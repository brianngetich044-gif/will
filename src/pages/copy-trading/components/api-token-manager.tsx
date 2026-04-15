import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { useStore } from '@/hooks/useStore';
import { localize } from '@deriv-com/translations';
import { IClientApiToken, TAccountType } from '@/stores/copy-trading-store';
import '../styles/api-token-manager.scss';

const ApiTokenManager = observer(() => {
    const { copy_trading } = useStore();
    const [show_form, setShowForm] = useState(false);
    const [form_data, setFormData] = useState({
        client_name: '',
        api_token: '',
        account_type: 'demo' as TAccountType,
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!form_data.client_name.trim()) {
            copy_trading.setError('Client name is required');
            return;
        }

        if (!form_data.api_token.trim()) {
            copy_trading.setError('API token is required');
            return;
        }

        const new_token: IClientApiToken = {
            id: `token_${Date.now()}`,
            client_name: form_data.client_name,
            api_token: form_data.api_token,
            account_type: form_data.account_type,
            is_active: true,
            created_at: new Date().toISOString(),
        };

        copy_trading.addApiToken(new_token);

        if (!copy_trading.error_message) {
            setFormData({ client_name: '', api_token: '', account_type: 'demo' });
            setShowForm(false);
        }
    };

    const tokens = copy_trading.getApiTokens();

    return (
        <div className='api-token-manager'>
            <div className='api-token-header'>
                <h2>{localize('Manage API Tokens')}</h2>
                <button className='btn-primary' onClick={() => setShowForm(!show_form)}>
                    {show_form ? localize('Cancel') : localize('Add New Token')}
                </button>
            </div>

            {show_form && (
                <form className='api-token-form' onSubmit={handleSubmit}>
                    <div className='form-group'>
                        <label htmlFor='client_name'>{localize('Client Name')}</label>
                        <input
                            type='text'
                            id='client_name'
                            name='client_name'
                            value={form_data.client_name}
                            onChange={handleInputChange}
                            placeholder={localize('Enter client name')}
                            required
                        />
                    </div>

                    <div className='form-group'>
                        <label htmlFor='api_token'>{localize('API Token')}</label>
                        <input
                            type='password'
                            id='api_token'
                            name='api_token'
                            value={form_data.api_token}
                            onChange={handleInputChange}
                            placeholder={localize('Enter API token')}
                            required
                        />
                        <small className='form-hint'>
                            {localize('Your API token will be stored securely in your browser')}
                        </small>
                    </div>

                    <div className='form-group'>
                        <label htmlFor='account_type'>{localize('Account Type')}</label>
                        <select
                            id='account_type'
                            name='account_type'
                            value={form_data.account_type}
                            onChange={handleInputChange}
                        >
                            <option value='demo'>{localize('Demo')}</option>
                            <option value='real'>{localize('Real')}</option>
                        </select>
                    </div>

                    <button type='submit' className='btn-primary'>
                        {localize('Add Token')}
                    </button>
                </form>
            )}

            <div className='token-list'>
                {tokens.length === 0 ? (
                    <div className='empty-state'>
                        <p>{localize('No API tokens added yet')}</p>
                        <p className='empty-state-subtitle'>
                            {localize('Add your first API token to get started with copy trading')}
                        </p>
                    </div>
                ) : (
                    tokens.map((token, index) => (
                        <div key={token.id} className='token-card'>
                            <div className='token-header'>
                                <div className='token-info'>
                                    <h3>{token.client_name}</h3>
                                    <span className={`badge badge-${token.account_type}`}>
                                        {token.account_type.toUpperCase()}
                                    </span>
                                </div>
                                <button
                                    className='btn-danger'
                                    onClick={() => copy_trading.removeApiToken(token.id)}
                                    title={localize('Delete token')}
                                >
                                    {localize('Delete')}
                                </button>
                            </div>

                            <div className='token-body'>
                                <div className='token-field'>
                                    <label>{localize('API Token')}</label>
                                    <code className='token-display'>
                                        {token.api_token.substring(0, 10)}...
                                        {token.api_token.substring(token.api_token.length - 10)}
                                    </code>
                                </div>

                                <div className='token-field'>
                                    <label>{localize('Created')}</label>
                                    <span className='token-date'>
                                        {new Date(token.created_at).toLocaleDateString()}
                                    </span>
                                </div>

                                {token.last_used && (
                                    <div className='token-field'>
                                        <label>{localize('Last Used')}</label>
                                        <span className='token-date'>
                                            {new Date(token.last_used).toLocaleDateString()}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className='token-actions'>
                                <label className='checkbox-label'>
                                    <input
                                        type='checkbox'
                                        checked={token.is_active}
                                        onChange={(e) =>
                                            copy_trading.updateApiToken(token.id, {
                                                is_active: e.target.checked,
                                            })
                                        }
                                    />
                                    <span>{localize('Active')}</span>
                                </label>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
});

export default ApiTokenManager;
