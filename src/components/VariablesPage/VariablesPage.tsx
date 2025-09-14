'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from '~/components/ToastProvider/ToastProvider';
import { useVariables, Variable } from '~/context/VariablesContext';
import styles from './VariablesPage.module.scss';

export const VariablesPage: React.FC = () => {
  const t = useTranslations('variables');
  const { variables, addVariable, updateVariable, removeVariable } = useVariables();
  const [newVariableName, setNewVariableName] = useState('');
  const [newVariableValue, setNewVariableValue] = useState('');
  const [editingVariable, setEditingVariable] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editValue, setEditValue] = useState('');

  const validateVariableName = (name: string): boolean => {
    if (!name.trim()) {
      toast.error(t('variableNameRequired'));
      return false;
    }
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
      toast.error(t('invalidVariableName'));
      return false;
    }
    return true;
  };

  const handleAddVariable = () => {
    if (!validateVariableName(newVariableName)) {
      return;
    }

    const trimmedName = newVariableName.trim();
    const trimmedValue = newVariableValue.trim();

    const existingVariable = variables.find((v) => v.name === trimmedName);
    if (existingVariable) {
      toast.error(t('variableExists'));
      return;
    }

    const newVariable: Variable = {
      name: trimmedName,
      value: trimmedValue,
    };

    addVariable(newVariable);
    setNewVariableName('');
    setNewVariableValue('');
    toast.success(t('variableAdded'));
  };

  const handleEditClick = (variable: Variable) => {
    setEditingVariable(variable.name);
    setEditName(variable.name);
    setEditValue(variable.value);
  };

  const handleSaveEdit = () => {
    if (!editingVariable) return;

    if (!validateVariableName(editName)) {
      return;
    }

    const trimmedName = editName.trim();
    const trimmedValue = editValue.trim();

    if (trimmedName !== editingVariable) {
      const existingVariable = variables.find((v) => v.name === trimmedName);
      if (existingVariable) {
        toast.error(t('variableExists'));
        return;
      }
    }

    const updatedVariable: Variable = {
      name: trimmedName,
      value: trimmedValue,
    };

    updateVariable(editingVariable, updatedVariable);
    setEditingVariable(null);
    setEditName('');
    setEditValue('');
    toast.success(t('variableUpdated'));
  };

  const handleCancelEdit = () => {
    setEditingVariable(null);
    setEditName('');
    setEditValue('');
  };

  const handleRemoveVariable = (name: string) => {
    removeVariable(name);
    toast.success(t('variableRemoved'));
  };

  const copyVariableReference = (name: string) => {
    const reference = `{{${name}}}`;
    navigator.clipboard
      .writeText(reference)
      .then(() => {
        toast.success(t('referenceCopied'));
      })
      .catch(() => {
        toast.error(t('copyFailed'));
      });
  };

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>{t('title')}</h1>
          <p className={styles.description}>{t('description')}</p>
        </div>

        <section className={styles.addSection}>
          <h2 className={styles.sectionTitle}>{t('addVariable')}</h2>
          <div className={styles.addForm}>
            <div className={styles.inputGroup}>
              <label htmlFor="variableName" className={styles.label}>
                {t('variableName')}
              </label>
              <input
                id="variableName"
                type="text"
                value={newVariableName}
                onChange={(e) => setNewVariableName(e.target.value)}
                placeholder={t('variableNamePlaceholder')}
                className={styles.input}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleAddVariable();
                  }
                }}
              />
            </div>
            <div className={styles.inputGroup}>
              <label htmlFor="variableValue" className={styles.label}>
                {t('variableValue')}
              </label>
              <input
                id="variableValue"
                type="text"
                value={newVariableValue}
                onChange={(e) => setNewVariableValue(e.target.value)}
                placeholder={t('variableValuePlaceholder')}
                className={styles.input}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleAddVariable();
                  }
                }}
              />
            </div>
            <button
              onClick={handleAddVariable}
              className={styles.addButton}
              disabled={!newVariableName.trim()}
            >
              {t('addVariable')}
            </button>
          </div>
        </section>

        <section className={styles.listSection}>
          <h2 className={styles.sectionTitle}>{t('existingVariables')}</h2>
          {variables.length === 0 ? (
            <div className={styles.emptyState}>
              <p>{t('noVariables')}</p>
              <p className={styles.emptyHint}> {t('noVariablesHint')}</p>
            </div>
          ) : (
            <div className={styles.variablesList}>
              {variables.map((variable) => (
                <div key={variable.name} className={styles.variableItem}>
                  {editingVariable === variable.name ? (
                    <div className={styles.editForm}>
                      <div className={styles.editInputs}>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className={styles.editInput}
                          placeholder={t('variableName')}
                        />
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className={styles.editInput}
                          placeholder={t('variableValue')}
                        />
                      </div>
                      <div className={styles.editActions}>
                        <button
                          onClick={handleSaveEdit}
                          className={styles.saveButton}
                          disabled={!editName.trim()}
                        >
                          {t('save')}
                        </button>
                        <button onClick={handleCancelEdit} className={styles.cancelButton}>
                          {t('cancel')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className={styles.variableInfo}>
                        <div className={styles.variableName}>
                          <span className={styles.nameLabel}>{t('name')}:</span>
                          <code className={styles.nameValue}>{variable.name}</code>
                          <button
                            onClick={() => copyVariableReference(variable.name)}
                            className={styles.copyButton}
                            title={t('copyReference')}
                          >
                            📋
                          </button>
                        </div>
                        <div className={styles.variableValue}>
                          <span className={styles.valueLabel}>{t('value')}:</span>
                          <code className={styles.valueText}>
                            {variable.value || t('emptyValue')}
                          </code>
                        </div>
                        <div className={styles.variableReference}>
                          <span className={styles.referenceLabel}>{t('reference')}:</span>
                          <code className={styles.referenceText}> {`{{${variable.name}}}`} </code>
                        </div>
                      </div>
                      <div className={styles.variableActions}>
                        <button
                          onClick={() => handleEditClick(variable)}
                          className={styles.editButton}
                        >
                          {t('edit')}
                        </button>
                        <button
                          onClick={() => handleRemoveVariable(variable.name)}
                          className={styles.removeButton}
                        >
                          {t('remove')}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
