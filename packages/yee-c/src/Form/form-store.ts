import {
  getNamePath,
  parsePath,
  setValueByPath,
  stringifyPath,
} from './utils/path';
import validate from './utils/validate';
import { scrollToFieldByName } from './utils/scroll';

import type {
  Callbacks,
  FieldEntity,
  FieldStatusData,
  FormInstance,
  FormListField,
  FormListOperation,
  GroupEntity,
  InternalNamePath,
  Name,
  NamePath,
  ScrollOptions,
  Store,
  TRIGGER,
  ValidateMessage,
} from './interface';

// Helper function: move array element
function move<T>(array: T[], from: number, to: number): T[] {
  if (from === to) return array;
  const result = [...array];
  const [item] = result.splice(from, 1);
  result.splice(to, 0, item);
  return result;
}

const GLOBAL_WATCH_KEY = '__ALL__';

const isRelatedNamePath = (first: string, second: string): boolean =>
  first === second ||
  first.startsWith(`${second}.`) ||
  second.startsWith(`${first}.`);

export class FormStore {
  private store: Store = {};
  private callbacks: Callbacks = {};
  private fieldEntities: FieldEntity[] = [];
  private fieldMap: Map<Name, FieldEntity> = new Map();
  private validateMessages: Map<Name, ValidateMessage[]> = new Map();
  private fieldStatuses: Map<Name, FieldStatusData> = new Map();
  private initialized = false;
  private initialValues: Store = {};
  // List key manager
  private listKeyManagers: Map<string, { keys: number[]; id: number }> =
    new Map();
  // Default validation message (overridden by useForm via locale)
  private defaultValidateMessage = '';
  // useWatch subscription management
  private watchers: Map<string, Set<() => void>> = new Map();
  // Field.Group group validators
  private groupEntities: Map<string, GroupEntity> = new Map();
  private groupId = 0;
  // Set default validation message
  setDefaultValidateMessage(message: string) {
    this.defaultValidateMessage = message;
  }

  // Initialize form instance
  initialize = ({
    initialValues,
    callbacks,
  }: {
    initialValues?: Store;
    callbacks?: Callbacks;
  }) => {
    // callbacks 每次挂载重绑：form 实例可由外层 useForm 持有、跨越 <Form> 卸载/重挂载存活，
    // 若只在此处注册一次，重挂载后 store 仍持旧挂载的 useEvent 闭包，其 ref 已随旧实例
    // 死亡（不再更新），onValuesChange 等会以过期闭包执行。
    if (callbacks) {
      this.setCallbacks(callbacks);
    }

    if (!this.initialized) {
      this.initialized = true;

      if (initialValues) {
        this.store = { ...this.store, ...initialValues };
        this.initialValues = JSON.parse(JSON.stringify(initialValues));
      }

      // Only refresh field entities, do not notify watchers (no value changes to watch during initialization)
      this.fieldEntities.forEach((entity) => {
        entity?.onStoreChange();
      });
    }
  };

  getFieldsValue = () => {
    return { ...this.store };
  };

  // Get nested value from store
  private getValueByPath = (path: InternalNamePath): any => {
    let current = this.store;
    for (const key of path) {
      if (current == null) return undefined; // eslint-disable-line eqeqeq
      current = current[key];
    }
    return current;
  };

  getFieldValue = (name: Name) => {
    const namePath = parsePath(name);
    return this.getValueByPath(namePath);
  };

  getFieldValidate = (name: Name) => {
    const normalizedName = stringifyPath(getNamePath(name));
    const messages = this.validateMessages.get(normalizedName);
    if (messages) {
      return messages[0];
    }
    return null;
  };

  getFieldStatus = (name: NamePath): FieldStatusData | null => {
    const normalizedName = stringifyPath(getNamePath(name));
    const manualStatus = this.fieldStatuses.get(normalizedName);
    const validateMessage = this.validateMessages.get(normalizedName)?.[0];

    // Rule errors reflect the current value and auto-clear once validation
    // passes, so they always take display precedence — a stale manually set
    // status must never hide why submission failed.
    if (validateMessage?.status === 'error') {
      return {
        status: 'error',
        message: validateMessage.message,
      };
    }

    if (manualStatus) {
      return { ...manualStatus };
    }

    if (validateMessage) {
      return {
        status: validateMessage.status,
        message: validateMessage.message,
      };
    }

    return null;
  };

  setFieldStatus = (name: NamePath, status: FieldStatusData | null) => {
    const normalizedName = stringifyPath(getNamePath(name));
    if (!normalizedName) return;

    if (status) {
      this.fieldStatuses.set(normalizedName, { ...status });
    } else {
      this.fieldStatuses.delete(normalizedName);
    }

    this.fieldMap.get(normalizedName)?.onStoreChange();
  };

  // Delete entries whose key equals or nests under one of `names`
  // (no names = delete all). Keeps rule messages and manual statuses in
  // sync with the fields that reset/clear actually touched.
  private deleteRelatedEntries = <T>(
    entries: Map<Name, T>,
    names?: NamePath[],
  ): void => {
    if (!names) {
      entries.clear();
      return;
    }

    const normalizedNames = names.map((name) =>
      stringifyPath(getNamePath(name)),
    );
    Array.from(entries.keys()).forEach((fieldName) => {
      if (normalizedNames.some((name) => isRelatedNamePath(fieldName, name))) {
        entries.delete(fieldName);
      }
    });
  };

  private clearFieldStatuses = (names?: NamePath[]) => {
    this.deleteRelatedEntries(this.fieldStatuses, names);
  };

  setFieldsValue = (newStore: Store, trigger: TRIGGER = 'onChange') => {
    if (trigger === 'reset' || trigger === 'clear') {
      // 'reset' replaces the whole store; 'clear' merges the given keys
      // (typically undefined) over the store so a partial clear never
      // wipes values of unrelated fields.
      this.store =
        trigger === 'reset' ? newStore : { ...this.store, ...newStore };
      if (trigger === 'reset') {
        this.callbacks?.onReset?.();
      } else {
        this.callbacks?.onClear?.();
      }
    } else if (
      trigger === 'update' ||
      trigger === 'onChange' ||
      trigger === 'onBlur' ||
      trigger === 'onSubmit' ||
      trigger === 'fill'
    ) {
      // Support nested path setting
      Object.entries(newStore).forEach(([key, value]) => {
        if (key.includes('.')) {
          // Nested path, use setValueByPath
          this.store = setValueByPath(this.store, parsePath(key), value);
        } else {
          // Top-level path, set directly
          this.store = {
            ...this.store,
            [key]: value,
          };
        }
        if (trigger !== 'fill') {
          this.callbacks?.onValuesChange?.(
            { [key]: value },
            this.getFieldsValue(),
          );
        }
      });
    }

    const changedKeys = Object.keys(newStore);
    const relatedFieldNames = this.getRelatedFieldNames(changedKeys);

    // Validate on onChange and onBlur (async — fire-and-forget so setFieldsValue
    // stays synchronous for its callers; results surface via onStoreChange).
    if (
      trigger === 'onChange' ||
      trigger === 'onBlur' ||
      trigger === 'onSubmit'
    ) {
      void this.validateFields(relatedFieldNames, trigger);
    }

    this.refreshField(newStore, relatedFieldNames);
  };

  resetFields = (name?: Name[]) => {
    if (!name) {
      // Reset all fields
      this.store = Object.keys(this.store).reduce((acc, key) => {
        acc[key] = this.initialValues[key];
        return acc;
      }, {} as Store);
    } else {
      // Reset specified fields, supports nested paths
      name.forEach((n) => {
        const parsedPath = parsePath(n);
        let initialVal: any;
        if (parsedPath.length > 1) {
          let current: any = this.initialValues;
          for (const key of parsedPath) {
            if (current == null) break; // eslint-disable-line eqeqeq
            current = current[key];
          }
          initialVal = current;
        } else {
          initialVal = this.initialValues[n];
        }
        if (parsedPath.length > 1) {
          this.store = setValueByPath(this.store, parsedPath, initialVal);
        } else {
          this.store = { ...this.store, [n]: initialVal };
        }
      });
    }
    this.callbacks?.onReset?.();
    // A named reset only clears rule messages of the fields it touched;
    // unrelated fields keep their (still valid) validation state.
    this.deleteRelatedEntries(this.validateMessages, name);
    this.clearFieldStatuses(name);
    this.groupEntities.forEach((entity) => entity.reset());
    this.refreshField();
  };

  clearFields = (name?: Name[]) => {
    const names = name || Object.keys(this.store);

    // Merge undefined over the current store (nested paths included) —
    // unrelated fields keep their values.
    let clearStore = { ...this.store };
    names.forEach((n) => {
      const parsedPath = parsePath(n);
      if (parsedPath.length > 1) {
        clearStore = setValueByPath(clearStore, parsedPath, undefined);
      } else {
        clearStore[n] = undefined;
      }
    });
    this.deleteRelatedEntries(this.validateMessages, name);
    this.clearFieldStatuses(name);
    this.store = clearStore;
    this.callbacks?.onClear?.();

    // clearStore carries the whole store (nested paths must materialize
    // it), so derive the refresh scope from `names` — only cleared
    // fields re-render, not the entire form.
    this.getRelatedFieldNames(names).forEach((fieldName) => {
      this.fieldMap.get(fieldName)?.onStoreChange();
    });
    this.notifyWatchers(names);
  };

  validateField = async (
    name: Name,
    trigger?: TRIGGER,
  ): Promise<ValidateMessage[]> => {
    const entity = this.fieldMap.get(name);
    if (!entity) {
      return [];
    }
    const err: ValidateMessage[] = [];
    const { rules, required } = entity.props;
    let mergedRules = rules || [];

    if (required) {
      mergedRules.push({
        required: true,
        message: this.defaultValidateMessage,
        validateTrigger: ['onChange', 'onSubmit'],
      });
    }
    if (trigger) {
      mergedRules = mergedRules.filter((rule) => {
        // 规则未显式声明 validateTrigger 时视同默认 ['onChange', 'onSubmit']（与内置
        // required 规则一致），不再匹配 onBlur 等其余触发时机——否则 Select/TreeSelect
        // 打开下拉时根 div 被瞬时聚焦又移焦，注入的 onBlur 会在未选值时就触发校验红字。
        // 显式声明 validateTrigger（含 'onBlur'）的规则照旧 opt-in 生效。
        const t = rule.validateTrigger ?? ['onChange', 'onSubmit'];
        if (t === trigger || t.includes(trigger as any)) {
          return true;
        }
        return false;
      });
    }
    // If no rules match the current trigger, skip validation entirely
    // to avoid clearing existing errors from a previous validation pass.
    if (trigger && mergedRules.length === 0) {
      return [];
    }
    const value = this.getFieldValue(name);
    for (const rule of mergedRules) {
      const result = await validate(rule, value);
      if (name && !result.passed) {
        err.push({
          ...rule,
          name: name,
          status: 'error',
          value,
          message: result.message ?? rule.message,
        } as ValidateMessage);
      }
    }
    if (err.length > 0) {
      this.validateMessages.set(name, err);
    } else if (this.validateMessages.has(name)) {
      this.validateMessages.delete(name);
    }
    // Notify the field to re-render so async validation results surface in the UI.
    entity?.onStoreChange();
    return err;
  };

  validateFields = async (
    names = Array.from(this.fieldMap.keys()),
    trigger?: TRIGGER,
  ): Promise<ValidateMessage[]> => {
    // Validate fields in parallel; Promise.all preserves input order so error
    // ordering stays stable regardless of how long each async validator takes.
    const results = await Promise.all(
      names.map((name) => this.validateField(name, trigger)),
    );
    let err: ValidateMessage[] = [];
    names.forEach((name, index) => {
      const messages = results[index];
      err = err.concat(messages);
      if (messages.length > 0) {
        this.validateMessages.set(name, messages);
      } else {
        this.validateMessages.delete(name);
      }
    });
    return err;
  };

  private getRelatedFieldNames = (changedKeys: string[]): Name[] =>
    Array.from(this.fieldMap.keys()).filter((fieldName) =>
      changedKeys.some((changedKey) =>
        isRelatedNamePath(String(fieldName), changedKey),
      ),
    );

  refreshField = (newStore?: Store, relatedFieldNames?: Name[]) => {
    if (newStore) {
      const changedKeys = Object.keys(newStore);
      const fieldNames =
        relatedFieldNames ?? this.getRelatedFieldNames(changedKeys);
      fieldNames.forEach((fieldName) => {
        this.fieldMap.get(fieldName)?.onStoreChange();
      });
      this.notifyWatchers(changedKeys);
    } else {
      this.fieldEntities.forEach((entity) => {
        entity?.onStoreChange();
      });
      this.notifyWatchers();
    }
  };

  subscribe = (namePath?: NamePath, callback?: () => void): (() => void) => {
    if (!callback) return () => {};
    const key =
      namePath !== undefined
        ? stringifyPath(getNamePath(namePath))
        : GLOBAL_WATCH_KEY;
    if (!this.watchers.has(key)) {
      this.watchers.set(key, new Set());
    }
    this.watchers.get(key)!.add(callback);
    return () => {
      const watchers = this.watchers.get(key);
      watchers?.delete(callback);
      if (watchers?.size === 0) {
        this.watchers.delete(key);
      }
    };
  };

  private notifyWatchers = (changedKeys?: string | string[]) => {
    if (changedKeys) {
      const keys = Array.isArray(changedKeys) ? changedKeys : [changedKeys];
      const callbacks = new Set<() => void>();
      this.watchers.forEach((watchers, watchedKey) => {
        if (
          watchedKey === GLOBAL_WATCH_KEY ||
          keys.some((changedKey) => isRelatedNamePath(watchedKey, changedKey))
        ) {
          watchers.forEach((callback) => callbacks.add(callback));
        }
      });
      callbacks.forEach((callback) => callback());
    } else {
      this.watchers.forEach((set) => set.forEach((cb) => cb()));
    }
  };

  registerGroupEntity = (id: string, entity: GroupEntity): (() => void) => {
    this.groupEntities.set(id, entity);
    return () => {
      this.groupEntities.delete(id);
    };
  };

  validateGroups = async (force = false): Promise<ValidateMessage[]> => {
    const results = await Promise.all(
      Array.from(this.groupEntities.values()).map((entity) =>
        entity.validate(force),
      ),
    );
    return results.reduce(
      (acc, messages) => acc.concat(messages),
      [] as ValidateMessage[],
    );
  };

  setCallbacks = (callbacks: Callbacks) => {
    this.callbacks = { ...this.callbacks, ...callbacks };
  };

  getCallbacks = () => {
    return this.callbacks;
  };

  // === List management methods (reference: rc-field-form) ===

  /**
   * Get or create list key manager
   * Key manager is used to maintain stable keys for list items
   */
  private getListKeyManager(namePath: InternalNamePath) {
    const key = stringifyPath(namePath);
    if (!this.listKeyManagers.has(key)) {
      this.listKeyManagers.set(key, { keys: [], id: 0 });
    }
    return this.listKeyManagers.get(key)!;
  }

  /**
   * Get list fields
   */
  getListFields = (name: NamePath): FormListField[] => {
    const namePath = getNamePath(name);
    const keyManager = this.getListKeyManager(namePath);
    const listValue = this.getValueByPath(namePath);

    if (!Array.isArray(listValue)) return [];

    // Ensure enough keys
    while (keyManager.keys.length < listValue.length) {
      keyManager.keys.push(keyManager.id++);
    }

    return listValue.map((_, index) => {
      const key = keyManager.keys[index] ?? index;
      return {
        key,
        name: index,
        isListField: true,
        value: _,
      };
    });
  };

  /**
   * Get list operation methods
   */
  getListOperations = (name: NamePath): FormListOperation => {
    const namePath = getNamePath(name);
    const keyManager = this.getListKeyManager(namePath);

    return {
      add: (defaultValue?: any, insertIndex?: number) => {
        const currentList = (this.getValueByPath(namePath) as any[]) || [];

        if (
          insertIndex !== undefined &&
          insertIndex >= 0 &&
          insertIndex <= currentList.length
        ) {
          // Insert at specified position
          keyManager.keys = [
            ...keyManager.keys.slice(0, insertIndex),
            keyManager.id,
            ...keyManager.keys.slice(insertIndex),
          ];
          const newList = [
            ...currentList.slice(0, insertIndex),
            defaultValue !== undefined ? defaultValue : {},
            ...currentList.slice(insertIndex),
          ];
          this.setListValue(namePath, newList);
        } else {
          // Append to end
          keyManager.keys.push(keyManager.id);
          const newList = [
            ...currentList,
            defaultValue !== undefined ? defaultValue : {},
          ];
          this.setListValue(namePath, newList);
        }
        keyManager.id += 1;
      },
      remove: (index: number | number[]) => {
        const indices = Array.isArray(index) ? index : [index];
        const indexSet = new Set(indices);
        const currentList = (this.getValueByPath(namePath) as any[]) || [];

        // Update keys
        keyManager.keys = keyManager.keys.filter((_, i) => !indexSet.has(i));

        // Update list values
        const newList = currentList.filter((_, i) => !indexSet.has(i));
        this.setListValue(namePath, newList);
      },
      move: (from: number, to: number) => {
        if (from === to) return;
        const currentList = (this.getValueByPath(namePath) as any[]) || [];

        if (
          from < 0 ||
          from >= currentList.length ||
          to < 0 ||
          to >= currentList.length
        ) {
          return;
        }

        // Move keys
        keyManager.keys = move(keyManager.keys, from, to);

        // Move list values
        const newList = move(currentList, from, to);
        this.setListValue(namePath, newList);
      },
    };
  };

  /**
   * Set list value (supports nested paths)
   */
  private setListValue(namePath: InternalNamePath, value: any[]): void {
    const updatedStore = setValueByPath(this.store, namePath, value);
    this.store = updatedStore;
    this.refreshField();
  }

  // Subscribe and unsubscribe
  registerFieldEntities = (entity: FieldEntity) => {
    const namePath = getNamePath(entity.props.name);
    const normalizedName = stringifyPath(namePath);

    this.fieldEntities.push(entity);
    this.fieldMap.set(normalizedName, entity);

    // Initialize field value
    if (normalizedName) {
      const parsedPath = parsePath(normalizedName);
      const isNested = parsedPath.length > 1;

      // Check if value already exists (supports nested paths)
      const hasValue = isNested
        ? this.getValueByPath(parsedPath as InternalNamePath) !== undefined
        : normalizedName in this.store;

      if (!hasValue) {
        const { initialValue } = entity.props;
        // Read from initialValues (supports nested paths)
        let initialFromForm: any;
        if (isNested) {
          let current: any = this.initialValues;
          for (const key of parsedPath) {
            if (current == null) break; // eslint-disable-line eqeqeq
            current = current[key];
          }
          initialFromForm = current;
        } else {
          initialFromForm = this.initialValues[normalizedName];
        }
        const value = initialValue ?? initialFromForm ?? undefined;

        if (isNested) {
          this.store = setValueByPath(this.store, parsedPath, value);
        } else {
          this.store = { ...this.store, [normalizedName]: value };
        }
        // When value is not undefined, notify watchers to trigger re-rendering of useWatch
        if (value !== undefined) {
          this.notifyWatchers(normalizedName);
        }
      }
    }
    entity.onStoreChange?.();

    return () => {
      this.fieldEntities = this.fieldEntities.filter((item) => item !== entity);
      this.fieldMap.delete(normalizedName);
      // In strict mode, fields are deleted. So field management is delegated to the consumer
      // const parsedPath = parsePath(normalizedName);
      // if (parsedPath.length > 1) {
      //   this.store = deletePath(this.store, parsedPath);
      // } else {
      //   delete this.store[normalizedName];
      // }
    };
  };

  submit = async (): Promise<ValidateMessage[]> => {
    const { onFinish, onFinishFailed } = this.callbacks;
    const fieldErrors = await this.validateFields();
    const groupErrors = await this.validateGroups(true);
    const statusErrors = Array.from(this.fieldStatuses.entries())
      .filter(
        ([, status]) => status.status === 'error' && status.blocking === true,
      )
      .map(
        ([name, status]): ValidateMessage => ({
          name,
          message: status.message ?? '',
          value: this.getFieldValue(name),
          status: 'error',
        }),
      );
    const allErrors = [...fieldErrors, ...groupErrors, ...statusErrors];
    if (allErrors.length === 0) {
      onFinish?.(this.getFieldsValue());
    } else {
      onFinishFailed?.(allErrors);
    }
    this.refreshField();
    return allErrors;
  };

  scrollToField = (name: NamePath, options?: ScrollOptions) => {
    scrollToFieldByName(null, name, options);
  };

  getForm(): FormInstance {
    return {
      getFieldValidate: this.getFieldValidate,
      getFieldStatus: this.getFieldStatus,
      setFieldStatus: this.setFieldStatus,
      getFieldsValue: this.getFieldsValue,
      getFieldValue: this.getFieldValue,
      setFieldsValue: this.setFieldsValue,
      resetFields: this.resetFields,
      clearFields: this.clearFields,
      validateField: this.validateField,
      submit: this.submit,
      scrollToField: this.scrollToField,
      setCallbacks: this.setCallbacks,
      getCallbacks: this.getCallbacks,
      registerFieldEntities: this.registerFieldEntities,
      validateFields: this.validateFields,
      initialize: this.initialize,
      getListFields: this.getListFields,
      getListOperations: this.getListOperations,
      subscribe: this.subscribe,
      registerGroupEntity: this.registerGroupEntity,
    };
  }
}
