import { Controller, FieldValues } from 'react-hook-form';

import Input from 'components/core/Input';

import { TFormInputProps } from './FormInput.types';

function FormInput<TFormValues extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  secure,
  multiline,
  minRows,
  maxRows,
  leftIcon,
  autoFocus,
  disabled,
  size,
  maxLength,
  inputMode,
  autoComplete,
  className,
  onPressEnter,
  onPressEscape,
}: TFormInputProps<TFormValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Input
          name={field.name}
          value={field.value}
          label={label}
          placeholder={placeholder}
          secure={secure}
          multiline={multiline}
          minRows={minRows}
          maxRows={maxRows}
          leftIcon={leftIcon}
          autoFocus={autoFocus}
          disabled={disabled}
          size={size}
          maxLength={maxLength}
          inputMode={inputMode}
          autoComplete={autoComplete}
          className={className}
          error={fieldState.error?.message}
          onChangeText={field.onChange}
          onPressEnter={onPressEnter}
          onPressEscape={onPressEscape}
          onBlur={field.onBlur}
        />
      )}
    />
  );
}

export default FormInput;
