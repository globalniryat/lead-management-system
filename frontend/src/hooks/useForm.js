import { useCallback, useState } from 'react';
import { flushSync } from 'react-dom';
import { getErrorInfo } from '../api/errors';

export default function useForm({ initialValues, validate, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const setValue = useCallback((name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const { [name]: _removed, ...rest } = current;
      return rest;
    });
  }, []);

  const handleChange = useCallback((event) => setValue(event.target.name, event.target.value), [setValue]);

  const reset = useCallback((nextValues) => {
    setValues(nextValues);
    setErrors({});
    setFormError('');
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const found = validate ? validate(values) : {};
    flushSync(() => {
      setErrors(found);
      setFormError('');
    });
    if (Object.keys(found).length > 0) {
      formElement.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      const { message, errors: fieldErrors } = getErrorInfo(error);
      const keys = Object.keys(fieldErrors);
      setErrors(fieldErrors);
      setFormError(keys.length === 0 || keys.some((key) => !(key in values)) ? message : '');
    } finally {
      setSubmitting(false);
    }
  };

  return { values, errors, formError, submitting, setValue, handleChange, handleSubmit, reset };
}
