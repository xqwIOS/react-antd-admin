import type { MyFormProps } from '@/components/core/form';
import type { FormInstance } from 'antd';

import { css } from '@emotion/react';

import MyButton from '@/components/basic/button';
import MyForm from '@/components/core/form';
import { useLocale } from '@/locales';

interface SearchProps<T> extends MyFormProps<T> {
  onSearch: (values: T) => void;
  onReset?: () => void;
  form: FormInstance;
}

const BaseSearch = <T extends object>(props: SearchProps<T>) => {
  const { children, onSearch, onReset, form, ...rest } = props;
  const { formatMessage } = useLocale();

  const onSubmit = async () => {
    const values = await form.validateFields();

    if (values) {
      onSearch(values);
    }
  };

  return (
    <div css={styles}>
      <MyForm {...rest} form={form} layout="inline">
        {children}
        <MyForm.Item>
          <MyButton type="primary" onClick={onSubmit}>
            {formatMessage({ id: 'component.search.request' })}
          </MyButton>

          <MyButton
            onClick={() => {
              form.resetFields();
              onReset?.();
            }}
          >
            {formatMessage({ id: 'component.search.reset' })}
          </MyButton>
        </MyForm.Item>
      </MyForm>
    </div>
  );
};

const MySearch = Object.assign(BaseSearch, {
  Item: MyForm.Item,
});

export default MySearch;

const styles = css`
  padding: 20px;
  .ant-form-item {
    margin-bottom: 20px;
  }
`;
