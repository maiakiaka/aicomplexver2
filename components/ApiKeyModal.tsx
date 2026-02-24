
import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Icon } from './icons';
import { testApiKey } from '../services/geminiService';

const STORAGE_KEY = 'user_gemini_api_key';

type ConnectionStatus = 'idle' | 'testing' | 'connected' | 'failed';

interface ApiKeyModalProps {
    isOpen: boolean;
    onClose: () => void;
    onStatusChange?: (status: ConnectionStatus) => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, onStatusChange }) => {
    const { t } = useLanguage();
    const [apiKey, setApiKey] = useState('');
    const [showKey, setShowKey] = useState(false);
    const [status, setStatus] = useState<ConnectionStatus>('idle');
    const [hasSavedKey, setHasSavedKey] = useState(false);
    const [maskedKey, setMaskedKey] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const backdropRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                setHasSavedKey(true);
                setMaskedKey(maskApiKey(saved));
                setStatus('connected');
                onStatusChange?.('connected');
                setApiKey('');
            } else {
                setHasSavedKey(false);
                setMaskedKey('');
                setStatus('idle');
                setApiKey('');
            }
            setShowKey(false);
            setErrorMessage('');
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen]);

    const maskApiKey = (key: string): string => {
        if (key.length <= 8) return '****';
        return key.substring(0, 4) + '***...***' + key.substring(key.length - 4);
    };

    const handleSave = async () => {
        const keyToTest = apiKey.trim();
        if (!keyToTest) return;

        setStatus('testing');
        setErrorMessage('');
        onStatusChange?.('testing');

        try {
            const isValid = await testApiKey(keyToTest);
            if (isValid) {
                localStorage.setItem(STORAGE_KEY, keyToTest);
                setHasSavedKey(true);
                setMaskedKey(maskApiKey(keyToTest));
                setStatus('connected');
                onStatusChange?.('connected');
                setApiKey('');
                setShowKey(false);
            } else {
                setStatus('failed');
                onStatusChange?.('failed');
                setErrorMessage(t('apiKeyConnectionFailed'));
            }
        } catch (err) {
            setStatus('failed');
            onStatusChange?.('failed');
            setErrorMessage(t('apiKeyConnectionFailed'));
        }
    };

    const handleDelete = () => {
        localStorage.removeItem(STORAGE_KEY);
        setHasSavedKey(false);
        setMaskedKey('');
        setApiKey('');
        setStatus('idle');
        onStatusChange?.('idle');
        setErrorMessage('');
    };

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === backdropRef.current) {
            onClose();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSave();
        }
        if (e.key === 'Escape') {
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div
            ref={backdropRef}
            onClick={handleBackdropClick}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
        >
            <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/50">
                    <div className="flex items-center gap-2">
                        <Icon name="key" className="w-5 h-5 text-amber-400" />
                        <h2 className="text-lg font-bold text-slate-100">{t('apiKeyModalTitle')}</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                    >
                        <Icon name="x-circle" className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-5 space-y-4">
                    {/* Status Badge */}
                    {hasSavedKey && status === 'connected' && (
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                            <div className="flex items-center gap-2">
                                <span className="relative flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                                </span>
                                <span className="text-emerald-400 font-semibold text-sm">{t('apiKeyConnectionSuccess')}</span>
                            </div>
                        </div>
                    )}

                    {status === 'failed' && (
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-red-500/10 border border-red-500/30">
                            <div className="flex items-center gap-2">
                                <span className="relative flex h-3 w-3">
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                                </span>
                                <span className="text-red-400 font-semibold text-sm">{errorMessage || t('apiKeyConnectionFailed')}</span>
                            </div>
                        </div>
                    )}

                    {/* Saved Key Display */}
                    {hasSavedKey && (
                        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/80 border border-slate-700/50">
                            <div className="flex items-center gap-2">
                                <Icon name="shield-check" className="w-4 h-4 text-emerald-400" />
                                <code className="text-sm text-slate-300 font-mono">{maskedKey}</code>
                            </div>
                            <button
                                onClick={handleDelete}
                                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors border border-red-500/20"
                            >
                                <Icon name="trash" className="w-3.5 h-3.5" />
                                {t('apiKeyDeleteBtn')}
                            </button>
                        </div>
                    )}

                    {/* Description */}
                    <p className="text-slate-400 text-sm leading-relaxed">
                        {t('apiKeyModalDescription')}
                    </p>

                    {/* Input */}
                    <div className="relative">
                        <input
                            ref={inputRef}
                            type={showKey ? 'text' : 'password'}
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={t('apiKeyPlaceholder')}
                            className="w-full px-4 py-3 pr-12 bg-slate-800 border border-slate-600 rounded-xl text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
                        />
                        <button
                            type="button"
                            onClick={() => setShowKey(!showKey)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                        >
                            <Icon name={showKey ? 'eye-slash' : 'eye'} className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Save Button */}
                    <button
                        onClick={handleSave}
                        disabled={!apiKey.trim() || status === 'testing'}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-500 text-slate-900 disabled:cursor-not-allowed font-bold text-sm rounded-xl transition-all duration-200 shadow-lg shadow-amber-500/20 disabled:shadow-none"
                    >
                        {status === 'testing' ? (
                            <>
                                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                {t('apiKeyTestingConnection')}
                            </>
                        ) : (
                            <>
                                <Icon name="shield-check" className="w-4 h-4" />
                                {t('apiKeySaveBtn')}
                            </>
                        )}
                    </button>
                </div>

                {/* Footer */}
                <div className="px-6 py-3 border-t border-slate-700/50 bg-slate-800/30">
                    <p className="text-slate-500 text-xs text-center">
                        {t('apiKeySecurityNote')}
                    </p>
                </div>
            </div>
        </div>
    );
};
