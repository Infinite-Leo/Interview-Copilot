document.addEventListener('DOMContentLoaded', () => {    
    const logger = {
        info: (...args) => console.log('[SettingsWindowUI]', ...args)
    };

    // Get DOM elements
    const closeButton = document.getElementById('closeButton');
    const quitButton = document.getElementById('quitButton');
    const speechProviderSelect = document.getElementById('speechProvider');
    const azureKeyInput = document.getElementById('azureKey');
    const azureRegionInput = document.getElementById('azureRegion');
    const whisperCommandInput = document.getElementById('whisperCommand');
    const whisperModelInput = document.getElementById('whisperModel');
    const whisperLanguageInput = document.getElementById('whisperLanguage');
    const whisperDeviceSelect = document.getElementById('whisperDevice');
    const whisperCaptureModeSelect = document.getElementById('whisperCaptureMode');
    const whisperResponseTargetSelect = document.getElementById('whisperResponseTarget');
    const whisperSegmentMsInput = document.getElementById('whisperSegmentMs');
    const chatGPTModelSelect = document.getElementById('chatGPTModel');
    const chatGPTStatus = document.getElementById('chatGPTStatus');
    const windowGapInput = document.getElementById('windowGap');
    const codingLanguageSelect = document.getElementById('codingLanguage');
    const activeSkillSelect = document.getElementById('activeSkill');
    const iconGrid = document.getElementById('iconGrid');
    const interviewModeSelect = document.getElementById('interviewMode');
    const responseLengthSelect = document.getElementById('responseLength');
    const assistanceStatus = document.getElementById('assistanceStatus');
    const profileFieldIds = ['candidateName', 'targetRole', 'education', 'skills', 'experience', 'projects', 'achievements', 'personalIntroduction', 'companyName', 'jobDescription', 'resumeSummary'];

    // Check if window.api exists
    if (!window.api) {
        console.error('window.api not available');
        return;
    }

    // Request current settings when window opens
    const requestCurrentSettings = () => {
        if (window.electronAPI && window.electronAPI.getSettings) {
            window.electronAPI.getSettings().then(settings => {
                loadSettingsIntoUI(settings);
            }).catch(error => {
                console.error('Failed to get settings:', error);
            });
        }
    };

    // Close button handler
    if (closeButton) {
        closeButton.addEventListener('click', () => {
            window.api.send('close-settings');
        });
    }

    // Quit button handler with multiple attempts
    if (quitButton) {
        quitButton.addEventListener('click', () => {
            try {
                // Try multiple ways to quit the app
                if (window.api && window.api.send) {
                    window.api.send('quit-app');
                }
                
                // Also try the electron API if available
                if (window.electronAPI && window.electronAPI.quit) {
                    window.electronAPI.quit();
                }
                
                // Fallback: close the window
                setTimeout(() => {
                    window.close();
                }, 500);
                
            } catch (error) {
                console.error('Error quitting app:', error);
                window.close();
            }
        });
    }

    // Function to load settings into UI
    const loadSettingsIntoUI = (settings) => {
        if (settings.speechProvider && speechProviderSelect) speechProviderSelect.value = settings.speechProvider;
        // Always set the input value, even if empty, so the user sees what's
        // currently configured (including env-derived defaults). Previously
        // empty strings were skipped which left stale UI values.
        if (azureKeyInput) azureKeyInput.value = '';
        const azureKeyStatus = document.getElementById('azureKeyStatus');
        if (azureKeyStatus) azureKeyStatus.textContent = settings.azureKeyConfigured ? 'A key is saved securely in the local environment file.' : 'No Azure key is configured.';
        if (azureRegionInput) azureRegionInput.value = settings.azureRegion || '';
        if (whisperCommandInput) whisperCommandInput.value = settings.whisperCommand || '';
        if (whisperModelInput) whisperModelInput.value = settings.whisperModel || '';
        if (whisperLanguageInput) whisperLanguageInput.value = settings.whisperLanguage || '';
        if (whisperDeviceSelect) whisperDeviceSelect.value = settings.whisperDevice || 'auto';
        if (whisperCaptureModeSelect) whisperCaptureModeSelect.value = settings.whisperCaptureMode || 'vad';
        if (whisperResponseTargetSelect) whisperResponseTargetSelect.value = settings.whisperResponseTarget || 'both';
        if (whisperSegmentMsInput) whisperSegmentMsInput.value = settings.whisperSegmentMs || '';
        if (windowGapInput) windowGapInput.value = settings.windowGap || '';

        // Set C++ as default if no coding language is specified
        if (codingLanguageSelect) {
            codingLanguageSelect.value = settings.codingLanguage || 'cpp';
        }

        if (settings.activeSkill && activeSkillSelect) activeSkillSelect.value = settings.activeSkill;
        if (interviewModeSelect) interviewModeSelect.value = settings.interviewMode || 'auto';
        if (responseLengthSelect) responseLengthSelect.value = settings.responseLength || 'standard';
        const profile = settings.candidateProfile || {};
        profileFieldIds.forEach((field) => {
            const input = document.getElementById(field);
            const key = field === 'candidateName' ? 'name' : field === 'companyName' ? 'company' : field;
            if (input) input.value = profile[key] || '';
        });
        updateAssistanceStatus(!!settings.assistancePaused);

        // Handle icon selection
        const selectedIcon = settings.selectedIcon || settings.appIcon;
        if (selectedIcon && iconGrid) {
            const iconOptions = iconGrid.querySelectorAll('.icon-option');
            iconOptions.forEach(option => {
                if (option.dataset.icon === selectedIcon) {
                    option.classList.add('selected');
                } else {
                    option.classList.remove('selected');
                }
            });
        }

        updateSpeechFieldStates();
    };

    // Load settings when window opens
    window.api.receive('load-settings', (settings) => {
        loadSettingsIntoUI(settings);
    });

    // Listen for settings window shown event
    if (window.electronAPI && window.electronAPI.receive) {
        window.electronAPI.receive('settings-window-shown', () => {
            requestCurrentSettings();
        });

    // Listen for coding language changes from other windows via helper
    window.electronAPI.onCodingLanguageChanged((event, data) => {
            if (data && data.language && codingLanguageSelect) {
                codingLanguageSelect.value = data.language;
                console.log('Language updated from overlay window:', data.language);
            }
    });
    }

    // Save settings helper function
    const saveSettings = () => {
        const settings = {};
        if (speechProviderSelect) settings.speechProvider = speechProviderSelect.value;
        if (azureKeyInput && azureKeyInput.value.trim()) settings.azureKey = azureKeyInput.value.trim();
        if (azureRegionInput) settings.azureRegion = azureRegionInput.value;
        if (whisperCommandInput) settings.whisperCommand = whisperCommandInput.value;
        if (whisperModelInput) settings.whisperModel = whisperModelInput.value;
        if (whisperLanguageInput) settings.whisperLanguage = whisperLanguageInput.value;
        if (whisperDeviceSelect) settings.whisperDevice = whisperDeviceSelect.value;
        if (whisperCaptureModeSelect) settings.whisperCaptureMode = whisperCaptureModeSelect.value;
        if (whisperResponseTargetSelect) settings.whisperResponseTarget = whisperResponseTargetSelect.value;
        if (whisperSegmentMsInput) settings.whisperSegmentMs = whisperSegmentMsInput.value;
        if (windowGapInput) settings.windowGap = windowGapInput.value;
        if (codingLanguageSelect) settings.codingLanguage = codingLanguageSelect.value;
        if (activeSkillSelect) settings.activeSkill = activeSkillSelect.value;
        
        window.api.send('save-settings', settings);
    };

    const saveInterviewPreferences = async () => {
        const candidateProfile = {};
        profileFieldIds.forEach((field) => {
            const input = document.getElementById(field);
            const key = field === 'candidateName' ? 'name' : field === 'companyName' ? 'company' : field;
            if (input) candidateProfile[key] = input.value;
        });
        try {
            await window.electronAPI.saveInterviewPreferences({
                interviewMode: interviewModeSelect?.value || 'auto',
                responseLength: responseLengthSelect?.value || 'standard',
                candidateProfile
            });
        } catch (error) {
            if (assistanceStatus) assistanceStatus.textContent = error.message || 'Could not save interview preferences';
        }
    };

    const updateSpeechFieldStates = () => {
        const provider = speechProviderSelect ? speechProviderSelect.value : 'azure';

        // Show/hide provider-specific field groups instead of just disabling
        // them. This keeps the settings UI clean — only the relevant fields
        // for the selected provider are visible.
        const azureGroup = document.getElementById('azureFields');
        const whisperGroup = document.getElementById('whisperFields');
        const azureNote = document.getElementById('azureFieldsNote');

        if (azureGroup) {
            azureGroup.style.display = provider === 'azure' ? '' : 'none';
        }
        if (whisperGroup) {
            whisperGroup.style.display = provider === 'whisper' ? '' : 'none';
        }
        if (azureNote) {
            azureNote.style.display = provider === 'azure' ? '' : 'none';
        }

        // Also toggle disabled attribute for any leftover direct field refs
        [azureKeyInput, azureRegionInput].forEach(input => {
            if (input) input.disabled = provider !== 'azure';
        });
        [whisperCommandInput, whisperModelInput, whisperLanguageInput, whisperDeviceSelect,
            whisperCaptureModeSelect, whisperResponseTargetSelect, whisperSegmentMsInput].forEach(input => {
            if (input) input.disabled = provider !== 'whisper';
        });
    };

    // Add event listeners for all inputs
    const inputs = [
        azureKeyInput,
        azureRegionInput,
        whisperCommandInput,
        whisperModelInput,
        whisperLanguageInput,
        whisperDeviceSelect,
        whisperCaptureModeSelect,
        whisperResponseTargetSelect,
        whisperSegmentMsInput,
        windowGapInput,
    ];

    inputs.forEach(input => {
        if (input) {
            input.addEventListener('change', saveSettings);
            input.addEventListener('blur', saveSettings);
        }
    });

    if (speechProviderSelect) {
        speechProviderSelect.addEventListener('change', () => {
            updateSpeechFieldStates();
            saveSettings();
        });
    }

    [interviewModeSelect, responseLengthSelect].forEach((select) => {
        select?.addEventListener('change', saveInterviewPreferences);
    });
    profileFieldIds.forEach((field) => {
        const input = document.getElementById(field);
        input?.addEventListener('change', saveInterviewPreferences);
        input?.addEventListener('blur', saveInterviewPreferences);
    });

    const updateAssistanceStatus = (state) => {
        if (!assistanceStatus) return;
        const lifecycleState = typeof state === 'string' ? state : (state?.state || (state?.paused ? 'PAUSED' : 'STOPPED'));
        const paused = lifecycleState === 'PAUSED';
        assistanceStatus.textContent = lifecycleState === 'STOPPING'
            ? 'Stopping · finishing audio processing…'
            : paused
                ? 'Paused · microphone stopped'
                : 'Ready · microphone is stopped until you start it';
        assistanceStatus.classList.toggle('is-paused', paused);
        assistanceStatus.classList.toggle('is-active', lifecycleState === 'ACTIVE' || lifecycleState === 'STOPPED');
    };

    document.getElementById('pauseAssistance')?.addEventListener('click', async () => {
        try {
            const result = await window.electronAPI.pauseAssistance();
            updateAssistanceStatus(result?.state || 'PAUSED');
        } catch (error) {
            if (assistanceStatus) assistanceStatus.textContent = error.message || 'Could not pause assistance';
        }
    });
    document.getElementById('resumeAssistance')?.addEventListener('click', async () => {
        try {
            const result = await window.electronAPI.resumeAssistance();
            if (result?.success) updateAssistanceStatus(result.state);
            else if (assistanceStatus) assistanceStatus.textContent = result?.error || 'Assistance could not be resumed yet.';
        } catch (error) {
            if (assistanceStatus) assistanceStatus.textContent = error.message || 'Could not resume assistance';
        }
    });
    window.electronAPI?.onAssistanceStatus?.((_event, state) => updateAssistanceStatus(state));
    window.electronAPI?.getAssistanceStatus?.()
        .then((state) => updateAssistanceStatus(state))
        .catch(() => updateAssistanceStatus('STOPPED'));

    // Language selection handler
    if (codingLanguageSelect) {
        codingLanguageSelect.addEventListener('change', (e) => {
            const lang = e.target.value;
            // use electronAPI so main broadcast is consistent
            if (window.electronAPI && window.electronAPI.saveSettings) {
                window.electronAPI.saveSettings({ codingLanguage: lang });
            } else {
                // fallback
                saveSettings();
            }
        });
    }

    // Skill selection handler
    if (activeSkillSelect) {
        activeSkillSelect.addEventListener('change', (e) => {
            saveSettings();
            // Also update the main window
            window.api.send('update-skill', e.target.value);
        });
    }

    updateSpeechFieldStates();

    const refreshChatGPTControls = async () => {
        if (!chatGPTModelSelect || !chatGPTStatus || !window.electronAPI) return;
        try {
            const session = await window.electronAPI.getChatGPTSession();
            chatGPTStatus.textContent = session.status === 'connected' && session.sharing
                ? (session.profileLabel ? `Connected · ${session.profileLabel}` : 'Connected')
                : session.status === 'connected' ? 'Enable ChatGPT usage sharing to continue'
                : session.status === 'reauth_required' ? (session.error?.message || 'Reconnect your ChatGPT account')
                : session.status === 'connecting' ? 'Waiting for ChatGPT sign-in…' : 'Not connected';
            chatGPTModelSelect.innerHTML = '<option value="">Select a model</option>';
            if (session.status === 'connected' && session.sharing) {
                const [models, settings] = await Promise.all([
                    window.electronAPI.listChatGPTModels(),
                    window.electronAPI.getSettings()
                ]);
                models.forEach((model) => {
                    const option = document.createElement('option');
                    option.value = model.slug;
                    option.textContent = model.displayName || model.slug;
                    chatGPTModelSelect.appendChild(option);
                });
                if (models.some((model) => model.slug === settings.chatGPTModel)) {
                    chatGPTModelSelect.value = settings.chatGPTModel;
                }
            } else {
                chatGPTModelSelect.innerHTML = '<option value="">Sign in to load models</option>';
            }
        } catch (error) {
            chatGPTStatus.textContent = error.message || 'Could not load account status';
        }
    };

    document.getElementById('connectChatGPT')?.addEventListener('click', async (event) => {
        const button = event.currentTarget;
        button.disabled = true;
        chatGPTStatus.textContent = 'Waiting for ChatGPT sign-in…';
        try {
            await window.electronAPI.signInToChatGPT();
            await refreshChatGPTControls();
        } catch (error) {
            chatGPTStatus.textContent = error.message || 'Sign-in failed';
        } finally {
            button.disabled = false;
        }
    });

    document.getElementById('testChatGPT')?.addEventListener('click', async () => {
        chatGPTStatus.textContent = 'Testing connection…';
        try {
            const result = await window.electronAPI.testChatGPTConnection();
            chatGPTStatus.textContent = result.success
                ? `Connected · ${result.model} · ${result.latency} ms`
                : (result.error || 'Connection test failed');
        } catch (error) {
            chatGPTStatus.textContent = error.message || 'Connection test failed';
        }
    });

    document.getElementById('disconnectChatGPT')?.addEventListener('click', async () => {
        try {
            await window.electronAPI.disconnectChatGPTAccount();
            await refreshChatGPTControls();
        } catch (error) {
            chatGPTStatus.textContent = error.message || 'Disconnect failed';
        }
    });

    chatGPTModelSelect?.addEventListener('change', async () => {
        if (!chatGPTModelSelect.value) return;
        try {
            const result = await window.electronAPI.selectChatGPTModel(chatGPTModelSelect.value);
            chatGPTStatus.textContent = `Model selected · ${result.model}`;
        } catch (error) {
            chatGPTStatus.textContent = error.message || 'Could not select model';
        }
    });

    // Initialize icon grid with correct paths
    const initializeIconGrid = () => {
        if (!iconGrid) return;

        const icons = [
            { key: 'terminal', name: 'Terminal', src: './assests/icons/terminal.png' },
            { key: 'activity', name: 'Activity', src: './assests/icons/activity.png' },
            { key: 'settings', name: 'Settings', src: './assests/icons/settings.png' }
        ];

        iconGrid.innerHTML = '';

        icons.forEach(icon => {
            const iconElement = document.createElement('div');
            iconElement.className = 'icon-option';
            iconElement.dataset.icon = icon.key;
            
            const img = document.createElement('img');
            img.src = icon.src;
            img.alt = icon.name;
            img.onload = () => {
                logger.info('Icon loaded successfully:', icon.src);
            };
            img.onerror = () => {
                console.error('Failed to load icon:', icon.src);
                // Try alternative paths
                const altPaths = [
                    `./assests/${icon.key}.png`,
                    `./assets/icons/${icon.key}.png`,
                    `./assets/${icon.key}.png`
                ];
                
                let pathIndex = 0;
                const tryNextPath = () => {
                    if (pathIndex < altPaths.length) {
                        img.src = altPaths[pathIndex];
                        pathIndex++;
                    } else {
                        img.style.display = 'none';
                        console.error('All icon paths failed for:', icon.key);
                    }
                };
                
                img.onload = () => {
                    logger.info('Icon loaded with alternative path:', img.src);
                };
                
                img.onerror = tryNextPath;
                tryNextPath();
            };
            
            const label = document.createElement('div');
            label.textContent = icon.name;
            
            iconElement.appendChild(img);
            iconElement.appendChild(label);
            
            // Click handler for icon selection
            iconElement.addEventListener('click', () => {                
                // Remove selection from all icons
                iconGrid.querySelectorAll('.icon-option').forEach(opt => {
                    opt.classList.remove('selected');
                });
                
                // Add selection to clicked icon
                iconElement.classList.add('selected');
                
                // Save the selection - this should trigger the app icon change
                window.api.send('save-settings', { selectedIcon: icon.key });
                
                // Show visual feedback
                iconElement.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    iconElement.style.transform = 'scale(1)';
                }, 100);
            });
            
            iconGrid.appendChild(iconElement);
        });
    };

    // Initialize icon grid
    initializeIconGrid();

    // Request settings on load
    setTimeout(() => {
        requestCurrentSettings();
        refreshChatGPTControls();
    }, 200);

    // ESC key to close
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            window.api.send('close-settings');
        }
    });
}); 
