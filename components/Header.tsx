
import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Icon } from './icons';
import { ApiKeyModal } from './ApiKeyModal';

type ConnectionStatus = 'idle' | 'testing' | 'connected' | 'failed';

const HeaderControls: React.FC = () => {
    const { language, setLanguage, t } = useLanguage();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [keyStatus, setKeyStatus] = useState<ConnectionStatus>('idle');

    useEffect(() => {
        const saved = localStorage.getItem('user_gemini_api_key');
        if (saved && saved.trim()) {
            setKeyStatus('connected');
        }
    }, []);

    return (
        <div className="absolute top-4 right-4 md:top-6 md:right-6 z-20 flex items-center gap-2">
            <a
                href="https://www.youtube.com/watch?v=IMKaFiz2Yi4"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 px-3 py-1.5 text-xs md:text-sm font-bold rounded-lg transition-colors duration-200 border border-slate-700 backdrop-blur-md"
                title="Hướng dẫn tạo API"
            >
                <Icon name="video-camera" className="w-4 h-4 text-blue-400" />
                <span className="hidden lg:inline">HƯỚNG DẪN TẠO API</span>
                <span className="lg:hidden">HƯỚNG DẪN</span>
            </a>

            <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-1.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 px-3 py-1.5 text-xs md:text-sm font-bold rounded-lg transition-colors duration-200 border border-slate-700 backdrop-blur-md relative"
                title={t('selectApiKey')}
            >
                <Icon name="key" className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">API KEY</span>
                <span className="sm:hidden">KEY</span>
                {/* Status dot */}
                {keyStatus === 'connected' && (
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border border-slate-800"></span>
                    </span>
                )}
            </button>

            <div className="flex space-x-1 bg-slate-800/80 backdrop-blur-md border border-slate-700/50 p-1 rounded-lg">
                <button
                    onClick={() => setLanguage('vi')}
                    aria-label="Switch to Vietnamese"
                    className={`px-3 py-1 text-sm font-bold rounded-md transition-colors duration-200 ${language === 'vi' ? 'bg-red-600 text-white shadow-md shadow-red-500/20' : 'text-slate-300 hover:bg-slate-700'
                        }`}
                >
                    VN
                </button>
                <button
                    onClick={() => setLanguage('en')}
                    aria-label="Switch to English"
                    className={`px-3 py-1 text-sm font-bold rounded-md transition-colors duration-200 ${language === 'en' ? 'bg-orange-600 text-white shadow-md shadow-orange-500/20' : 'text-slate-300 hover:bg-slate-700'
                        }`}
                >
                    EN
                </button>
            </div>

            <ApiKeyModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onStatusChange={setKeyStatus}
            />
        </div>
    );
};

interface HeaderProps {
    onBack?: () => void;
    isProMode?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onBack, isProMode }) => {
    const { t } = useLanguage();
    return (
        <header className="flex flex-col items-center mb-8 text-center relative">
            {onBack && (
                <button
                    onClick={onBack}
                    className="absolute top-4 left-4 md:top-6 md:left-6 z-20 p-2 text-slate-400 hover:text-white transition-colors rounded-full hover:bg-slate-800/80 backdrop-blur-sm border border-slate-700/50 hover:border-slate-500"
                    title={t('navHome')}
                >
                    <Icon name="arrow-uturn-left" className="w-6 h-6" />
                </button>
            )}
            <HeaderControls />
            <h1 className="text-4xl sm:text-5xl font-bold tracking-wide text-slate-100" style={{ textShadow: '0 0 20px rgba(99, 102, 241, 0.5), 0 0 5px rgba(255, 255, 255, 0.5)' }}>
                {t('appTitle')}
            </h1>
            <p className="text-slate-400 mt-2 text-sm">{t('developedBy')}</p>
            <p className="text-slate-400 text-sm">{t('sponsoredBy')}</p>
            {isProMode && (
                <p className="text-red-500 text-xs md:text-sm mt-1 font-semibold animate-pulse">
                    {t('apiVersionWarning')}
                </p>
            )}
        </header>
    );
}
