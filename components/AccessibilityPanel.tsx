"use client";
import { useState, useEffect } from "react";

interface AccessibilitySettings {
  highContrast: boolean;
  largeText: boolean;
  extraLargeText: boolean;
  voiceSpeed: number;
  autoRead: boolean;
  keyboardNavigation: boolean;
  voiceMode: boolean;
}

export default function AccessibilityPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState<AccessibilitySettings>({
    highContrast: false,
    largeText: false,
    extraLargeText: false,
    voiceSpeed: 1,
    autoRead: false,
    keyboardNavigation: true,
    voiceMode: false,
  });

  // Load settings from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('accessibility-settings');
    if (saved) {
      const parsedSettings = JSON.parse(saved);
      setSettings(parsedSettings);
      applySettings(parsedSettings);
    }
  }, []);

  // Save settings to localStorage and apply them
  const updateSetting = (key: keyof AccessibilitySettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem('accessibility-settings', JSON.stringify(newSettings));
    applySettings(newSettings);
    
    // Announce change for screen readers
    announceChange(key, value);
  };

  const applySettings = (settings: AccessibilitySettings) => {
    const body = document.body;
    
    // Remove all accessibility classes first
    body.classList.remove('high-contrast', 'large-text', 'extra-large-text', 'voice-mode');
    
    // Apply new classes
    if (settings.highContrast) body.classList.add('high-contrast');
    if (settings.largeText) body.classList.add('large-text');
    if (settings.extraLargeText) body.classList.add('extra-large-text');
    if (settings.voiceMode) body.classList.add('voice-mode');
  };

  const announceChange = (setting: string, value: any) => {
    const announcement = `${setting.replace(/([A-Z])/g, ' $1').toLowerCase()} ${value ? 'enabled' : 'disabled'}`;
    const utterance = new SpeechSynthesisUtterance(announcement);
    utterance.rate = settings.voiceSpeed;
    speechSynthesis.speak(utterance);
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = settings.voiceSpeed;
      speechSynthesis.speak(utterance);
    }
  };

  const resetSettings = () => {
    const defaultSettings: AccessibilitySettings = {
      highContrast: false,
      largeText: false,
      extraLargeText: false,
      voiceSpeed: 1,
      autoRead: false,
      keyboardNavigation: true,
      voiceMode: false,
    };
    setSettings(defaultSettings);
    localStorage.setItem('accessibility-settings', JSON.stringify(defaultSettings));
    applySettings(defaultSettings);
    speak("Accessibility settings reset to default");
  };

  return (
    <>
      {/* Accessibility Toggle Button */}
      <button
        className="accessibility-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open accessibility settings"
        title="Accessibility Settings"
      >
        ♿
      </button>

      {/* Accessibility Panel */}
      {isOpen && (
        <div className="accessibility-panel" role="dialog" aria-labelledby="accessibility-title">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 id="accessibility-title" style={{ margin: 0 }}>♿ Accessibility Settings</h3>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close accessibility settings"
              style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Visual Settings */}
            <fieldset style={{ border: '1px solid var(--gray-300)', borderRadius: '8px', padding: '12px' }}>
              <legend style={{ fontWeight: '600', color: 'var(--primary-purple)' }}>👁️ Visual Settings</legend>
              
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <input
                  type="checkbox"
                  checked={settings.highContrast}
                  onChange={(e) => updateSetting('highContrast', e.target.checked)}
                  aria-describedby="high-contrast-desc"
                />
                <span>High Contrast Mode</span>
              </label>
              <p id="high-contrast-desc" style={{ fontSize: '0.8rem', color: 'var(--gray-600)', margin: '0 0 12px 24px' }}>
                Black background with white text for better visibility
              </p>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <input
                  type="checkbox"
                  checked={settings.largeText}
                  onChange={(e) => updateSetting('largeText', e.target.checked)}
                  aria-describedby="large-text-desc"
                />
                <span>Large Text</span>
              </label>
              <p id="large-text-desc" style={{ fontSize: '0.8rem', color: 'var(--gray-600)', margin: '0 0 12px 24px' }}>
                Increase text size by 25%
              </p>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  checked={settings.extraLargeText}
                  onChange={(e) => updateSetting('extraLargeText', e.target.checked)}
                  aria-describedby="extra-large-text-desc"
                />
                <span>Extra Large Text</span>
              </label>
              <p id="extra-large-text-desc" style={{ fontSize: '0.8rem', color: 'var(--gray-600)', margin: '0 0 0 24px' }}>
                Increase text size by 50%
              </p>
            </fieldset>

            {/* Voice Settings */}
            <fieldset style={{ border: '1px solid var(--gray-300)', borderRadius: '8px', padding: '12px' }}>
              <legend style={{ fontWeight: '600', color: 'var(--primary-purple)' }}>🔊 Voice Settings</legend>
              
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <input
                  type="checkbox"
                  checked={settings.voiceMode}
                  onChange={(e) => updateSetting('voiceMode', e.target.checked)}
                  aria-describedby="voice-mode-desc"
                />
                <span>Voice-First Mode</span>
              </label>
              <p id="voice-mode-desc" style={{ fontSize: '0.8rem', color: 'var(--gray-600)', margin: '0 0 12px 24px' }}>
                Optimized for hands-free voice interaction
              </p>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <input
                  type="checkbox"
                  checked={settings.autoRead}
                  onChange={(e) => updateSetting('autoRead', e.target.checked)}
                  aria-describedby="auto-read-desc"
                />
                <span>Auto-Read Responses</span>
              </label>
              <p id="auto-read-desc" style={{ fontSize: '0.8rem', color: 'var(--gray-600)', margin: '0 0 12px 24px' }}>
                Automatically read chatbot responses aloud
              </p>

              <label style={{ display: 'block', marginBottom: '8px' }}>
                <span style={{ display: 'block', marginBottom: '4px' }}>Voice Speed: {settings.voiceSpeed}x</span>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={settings.voiceSpeed}
                  onChange={(e) => updateSetting('voiceSpeed', parseFloat(e.target.value))}
                  style={{ width: '100%' }}
                  aria-label="Voice speed"
                />
              </label>
            </fieldset>

            {/* Quick Actions */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                className="btn secondary"
                onClick={() => speak("This is a test of the voice system. Voice speed is set to " + settings.voiceSpeed + " times normal speed.")}
                style={{ fontSize: '0.9rem' }}
              >
                🔊 Test Voice
              </button>
              <button
                className="btn secondary"
                onClick={resetSettings}
                style={{ fontSize: '0.9rem' }}
              >
                🔄 Reset All
              </button>
            </div>

            {/* Keyboard Shortcuts Info */}
            <details style={{ fontSize: '0.9rem' }}>
              <summary style={{ cursor: 'pointer', fontWeight: '600', color: 'var(--primary-purple)' }}>
                ⌨️ Keyboard Shortcuts
              </summary>
              <div style={{ marginTop: '8px', padding: '8px', background: 'var(--gray-100)', borderRadius: '6px' }}>
                <p><strong>Tab:</strong> Navigate between elements</p>
                <p><strong>Enter/Space:</strong> Activate buttons</p>
                <p><strong>Escape:</strong> Close dialogs</p>
                <p><strong>Ctrl + /:</strong> Open accessibility panel</p>
              </div>
            </details>
          </div>
        </div>
      )}
    </>
  );
}
