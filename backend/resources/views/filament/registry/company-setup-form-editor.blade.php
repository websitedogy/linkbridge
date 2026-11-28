<x-filament-panels::page class="forms-editor-page">
    <style>
        .forms-editor-page {
            min-height: calc(100vh - 4rem);
            margin: -1.5rem;
            padding: 0 1rem 4rem;
            background: #f0ebf8;
            color: #202124;
            font-family: Roboto, Arial, sans-serif;
        }

        .forms-editor-page .fi-page-header-main-ctn > .fi-header {
            display: none !important;
        }

        .forms-editor-page .fi-page-main,
        .forms-editor-page .fi-page-content {
            padding: 0;
            background: transparent;
        }

        /* Top Google Forms App Bar */
        .gfe-appbar {
            position: sticky;
            top: 0;
            z-index: 30;
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 4.25rem;
            margin: 0 -1rem 1.5rem;
            padding: 0 1.25rem;
            background: #fff;
            border-bottom: 1px solid #dadce0;
            box-shadow: 0 1px 2px rgba(60,64,67,0.06);
        }

        .gfe-appbar-left {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            min-width: 14rem;
        }

        .gfe-icon-doc {
            width: 2.25rem;
            height: 2.25rem;
            color: #673ab7;
            flex-shrink: 0;
        }

        .gfe-appbar-title-wrap {
            display: flex;
            flex-direction: column;
        }

        .gfe-appbar-title {
            font-size: 1.15rem;
            font-weight: 500;
            color: #202124;
            max-width: 16rem;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .gfe-appbar-status {
            font-size: 0.75rem;
            color: #5f6368;
            display: flex;
            align-items: center;
            gap: 0.25rem;
        }

        /* Center Tabs: Questions, Responses, Settings */
        .gfe-appbar-center {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 1.5rem;
            height: 100%;
        }

        .gfe-tab {
            display: inline-flex;
            align-items: center;
            gap: 0.4rem;
            height: 100%;
            padding: 0 0.5rem;
            font-size: 0.9rem;
            font-weight: 500;
            color: #5f6368;
            text-decoration: none;
            border-bottom: 3px solid transparent;
            cursor: pointer;
            transition: color 0.15s, border-color 0.15s;
        }

        .gfe-tab:hover {
            color: #202124;
        }

        .gfe-tab.is-active {
            color: #673ab7;
            font-weight: 600;
            border-bottom-color: #673ab7;
        }

        .gfe-badge {
            background: #f1f3f4;
            color: #5f6368;
            font-size: 0.75rem;
            padding: 0.1rem 0.45rem;
            border-radius: 1rem;
            font-weight: 600;
        }

        /* Right Actions */
        .gfe-appbar-right {
            display: flex;
            align-items: center;
            gap: 0.4rem;
        }

        .gfe-top-icon-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 2.35rem;
            height: 2.35rem;
            border-radius: 50%;
            border: 0;
            background: transparent;
            color: #5f6368;
            cursor: pointer;
            text-decoration: none;
            transition: background 0.15s, color 0.15s;
        }

        .gfe-top-icon-btn:hover {
            background: #f1f3f4;
            color: #202124;
        }

        .gfe-publish-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: #673ab7;
            color: #fff;
            font-size: 0.875rem;
            font-weight: 600;
            padding: 0.5rem 1.4rem;
            border-radius: 0.35rem;
            border: 0;
            cursor: pointer;
            margin-left: 0.5rem;
            box-shadow: 0 1px 2px rgba(60,64,67,0.25);
            transition: background 0.15s, box-shadow 0.15s;
        }

        .gfe-publish-btn:hover {
            background: #5e35b1;
            box-shadow: 0 1px 3px rgba(60,64,67,0.35);
        }

        /* Workspace container */
        .gfe-container {
            max-width: 48rem;
            margin: 0 auto;
            position: relative;
        }

        /* Card styles */
        .gfe-card {
            background: #fff;
            border-radius: 0.5rem;
            border: 1px solid #dadce0;
            box-shadow: 0 1px 2px rgba(60,64,67,0.12);
            margin-bottom: 1rem;
            position: relative;
            transition: box-shadow 0.15s;
        }

        /* Form Header Card */
        .gfe-form-header-card {
            overflow: hidden;
            border-top: 10px solid #673ab7;
        }

        .gfe-form-header-body {
            padding: 1.5rem 1.5rem 1.25rem;
        }

        .gfe-form-title-input {
            width: 100%;
            border: 0;
            border-bottom: 1px solid transparent;
            font-size: 2rem;
            font-weight: 500;
            color: #202124;
            padding: 0.25rem 0;
            outline: none;
            transition: border-color 0.15s;
            background: transparent;
        }

        .gfe-form-title-input:focus {
            border-bottom: 2px solid #673ab7;
        }

        .gfe-form-desc-input {
            width: 100%;
            border: 0;
            border-bottom: 1px solid transparent;
            font-size: 0.925rem;
            color: #5f6368;
            padding: 0.4rem 0;
            margin-top: 0.5rem;
            outline: none;
            resize: vertical;
            min-height: 2.2rem;
            background: transparent;
            transition: border-color 0.15s;
        }

        .gfe-form-desc-input:focus {
            border-bottom: 2px solid #673ab7;
        }

        /* Company Type Input & Active Settings Row */
        .gfe-form-meta-box {
            margin-top: 1.25rem;
            padding-top: 1rem;
            border-top: 1px solid #eceff1;
            display: grid;
            grid-template-columns: 1fr auto;
            gap: 1.25rem;
            align-items: center;
        }

        .gfe-meta-field {
            display: flex;
            flex-direction: column;
            gap: 0.35rem;
        }

        .gfe-meta-label {
            font-size: 0.8rem;
            font-weight: 600;
            color: #5f6368;
            text-transform: uppercase;
            letter-spacing: 0.03em;
        }

        .gfe-company-type-input {
            width: 100%;
            padding: 0.55rem 0.75rem;
            border: 1px solid #dadce0;
            border-radius: 0.35rem;
            font-size: 0.95rem;
            color: #202124;
            background: #fff;
            outline: none;
            transition: border-color 0.15s, box-shadow 0.15s;
        }

        .gfe-company-type-input:focus {
            border-color: #673ab7;
            box-shadow: 0 0 0 2px rgba(103,58,183,0.15);
        }

        .gfe-meta-hint {
            font-size: 0.75rem;
            color: #70757a;
            margin-top: 0.2rem;
        }

        /* Active Switch */
        .gfe-switch-row {
            display: inline-flex;
            align-items: center;
            gap: 0.65rem;
            cursor: pointer;
            user-select: none;
        }

        .gfe-switch {
            position: relative;
            display: inline-block;
            width: 36px;
            height: 20px;
        }

        .gfe-switch input {
            opacity: 0;
            width: 0;
            height: 0;
        }

        .gfe-switch-slider {
            position: absolute;
            cursor: pointer;
            inset: 0;
            background-color: #bdc1c6;
            transition: .2s;
            border-radius: 20px;
        }

        .gfe-switch-slider:before {
            position: absolute;
            content: "";
            height: 14px;
            width: 14px;
            left: 3px;
            bottom: 3px;
            background-color: white;
            transition: .2s;
            border-radius: 50%;
            box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        }

        input:checked + .gfe-switch-slider {
            background-color: #b39ddb;
        }

        input:checked + .gfe-switch-slider:before {
            transform: translateX(16px);
            background-color: #673ab7;
        }

        /* Question Card */
        .gfe-question-card {
            padding: 1.25rem 1.5rem 1.25rem;
        }

        .gfe-question-card.is-active {
            border-left: 6px solid #4285f4 !important;
            padding-left: calc(1.5rem - 6px);
            box-shadow: 0 2px 6px rgba(60,64,67,0.18);
        }

        /* Drag Handle at Top Center */
        .gfe-drag-handle {
            display: flex;
            justify-content: center;
            align-items: center;
            margin-top: -0.65rem;
            margin-bottom: 0.65rem;
            color: #dadce0;
            cursor: grab;
            user-select: none;
        }

        .gfe-drag-handle:hover {
            color: #70757a;
        }

        /* Question Header: Title input and Type selector */
        .gfe-question-row {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 14.5rem;
            gap: 1.25rem;
            align-items: start;
        }

        .gfe-question-title-wrap {
            position: relative;
            display: flex;
            align-items: center;
            background: #f1f3f4;
            border-radius: 0.35rem 0.35rem 0 0;
            border-bottom: 1px solid #70757a;
            padding: 0.15rem 0.75rem;
            transition: border-color 0.15s, background 0.15s;
        }

        .gfe-question-title-wrap:focus-within {
            border-bottom: 2px solid #673ab7;
            background: #eceff1;
        }

        .gfe-question-title-input {
            width: 100%;
            border: 0;
            background: transparent;
            font-size: 1rem;
            color: #202124;
            padding: 0.65rem 0;
            outline: none;
        }

        .gfe-input-media-btn {
            background: transparent;
            border: 0;
            color: #5f6368;
            cursor: pointer;
            padding: 0.25rem;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }

        .gfe-input-media-btn:hover {
            background: rgba(0,0,0,0.06);
            color: #202124;
        }

        /* Custom Question Type Dropdown */
        .gfe-type-selector {
            position: relative;
        }

        .gfe-type-trigger {
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 0.5rem;
            padding: 0.65rem 0.85rem;
            border: 1px solid #dadce0;
            border-radius: 0.35rem;
            background: #fff;
            color: #202124;
            font-size: 0.875rem;
            cursor: pointer;
            transition: border-color 0.15s, background 0.15s;
            user-select: none;
        }

        .gfe-type-trigger:hover {
            background: #f8f9fa;
        }

        .gfe-type-trigger-left {
            display: flex;
            align-items: center;
            gap: 0.65rem;
            min-width: 0;
        }

        .gfe-type-icon {
            width: 1.15rem;
            height: 1.15rem;
            color: #5f6368;
            flex-shrink: 0;
        }

        .gfe-type-label {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            font-weight: 500;
        }

        /* Popover Menu (Image 2 style) */
        .gfe-type-menu {
            position: absolute;
            top: calc(100% + 4px);
            right: 0;
            z-index: 50;
            width: 16.5rem;
            background: #fff;
            border: 1px solid #dadce0;
            border-radius: 0.35rem;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            padding: 0.4rem 0;
            max-height: 26rem;
            overflow-y: auto;
        }

        .gfe-type-item {
            width: 100%;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.6rem 1rem;
            border: 0;
            background: transparent;
            color: #202124;
            font-size: 0.875rem;
            text-align: left;
            cursor: pointer;
            transition: background 0.1s;
        }

        .gfe-type-item:hover {
            background: #f1f3f4;
        }

        .gfe-type-item.is-selected {
            background: #ede7f6;
            color: #673ab7;
            font-weight: 500;
        }

        .gfe-type-item.is-selected .gfe-type-icon {
            color: #673ab7;
        }

        .gfe-type-divider {
            height: 1px;
            background: #dadce0;
            margin: 0.35rem 0;
        }

        /* Options list */
        .gfe-options-list {
            display: flex;
            flex-direction: column;
            gap: 0.65rem;
            margin-top: 1.25rem;
        }

        .gfe-option-row {
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }

        .gfe-opt-circle {
            width: 1.15rem;
            height: 1.15rem;
            border: 2px solid #bdc1c6;
            border-radius: 50%;
            flex-shrink: 0;
        }

        .gfe-opt-square {
            width: 1.15rem;
            height: 1.15rem;
            border: 2px solid #bdc1c6;
            border-radius: 0.2rem;
            flex-shrink: 0;
        }

        .gfe-opt-num {
            width: 1.15rem;
            font-size: 0.85rem;
            color: #5f6368;
            font-weight: 600;
            text-align: right;
            flex-shrink: 0;
        }

        .gfe-option-input {
            flex: 1;
            border: 0;
            border-bottom: 1px solid transparent;
            font-size: 0.9rem;
            color: #202124;
            padding: 0.35rem 0;
            outline: none;
            background: transparent;
            transition: border-color 0.15s;
        }

        .gfe-option-input:focus {
            border-bottom: 1px solid #673ab7;
        }

        .gfe-option-del {
            background: transparent;
            border: 0;
            color: #70757a;
            cursor: pointer;
            padding: 0.25rem;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }

        .gfe-option-del:hover {
            color: #d93025;
            background: #fce8e6;
        }

        /* Add option / Add other row */
        .gfe-add-option-row {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            margin-top: 0.25rem;
            font-size: 0.875rem;
            color: #70757a;
        }

        .gfe-add-opt-link {
            color: #70757a;
            background: transparent;
            border: 0;
            padding: 0.25rem 0;
            font: inherit;
            cursor: pointer;
            border-bottom: 1px solid transparent;
        }

        .gfe-add-opt-link:hover {
            border-bottom-color: #70757a;
        }

        .gfe-add-other-link {
            color: #1a73e8;
            background: transparent;
            border: 0;
            padding: 0.25rem 0;
            font: inherit;
            font-weight: 500;
            cursor: pointer;
        }

        .gfe-add-other-link:hover {
            text-decoration: underline;
        }

        /* Text preview line */
        .gfe-text-placeholder-line {
            display: block;
            width: 60%;
            border-bottom: 1px dotted #dadce0;
            padding: 0.5rem 0;
            font-size: 0.875rem;
            color: #70757a;
            margin-top: 1rem;
        }

        .gfe-text-placeholder-line.long {
            width: 85%;
            padding-bottom: 1.5rem;
        }

        .gfe-upload-placeholder-box {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            margin-top: 1rem;
            padding: 0.85rem 1rem;
            border: 1px dashed #dadce0;
            border-radius: 0.35rem;
            color: #5f6368;
            font-size: 0.875rem;
            background: #fafafa;
        }

        /* Card Footer */
        .gfe-card-footer {
            margin-top: 1.5rem;
            padding-top: 0.75rem;
            border-top: 1px solid #dadce0;
            display: flex;
            align-items: center;
            justify-content: flex-end;
            gap: 0.5rem;
        }

        .gfe-footer-icon-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 2.25rem;
            height: 2.25rem;
            border-radius: 50%;
            border: 0;
            background: transparent;
            color: #5f6368;
            cursor: pointer;
            transition: background 0.15s, color 0.15s;
        }

        .gfe-footer-icon-btn:hover {
            background: #f1f3f4;
            color: #202124;
        }

        .gfe-footer-icon-btn.is-danger:hover {
            background: #fce8e6;
            color: #d93025;
        }

        .gfe-footer-vsep {
            width: 1px;
            height: 1.5rem;
            background: #dadce0;
            margin: 0 0.5rem;
        }

        .gfe-required-wrap {
            display: flex;
            align-items: center;
            gap: 0.55rem;
            font-size: 0.875rem;
            color: #202124;
            cursor: pointer;
            margin-right: 0.5rem;
            user-select: none;
        }

        /* Advanced section drawer */
        .gfe-advanced-box {
            width: 100%;
            margin-top: 0.75rem;
            padding: 0.75rem 1rem;
            background: #f8f9fa;
            border-radius: 0.35rem;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1rem;
        }

        /* Floating Right Sidebar (Google Forms tool pallet) */
        .gfe-floating-sidebar {
            position: sticky;
            top: 5.5rem;
            float: right;
            margin-right: -3.8rem;
            margin-top: 0.5rem;
            width: 3rem;
            background: #fff;
            border: 1px solid #dadce0;
            border-radius: 0.5rem;
            box-shadow: 0 2px 6px rgba(60,64,67,0.15);
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 0.4rem 0;
            gap: 0.35rem;
            z-index: 20;
        }

        .gfe-side-tool-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 2.25rem;
            height: 2.25rem;
            border-radius: 50%;
            border: 0;
            background: transparent;
            color: #5f6368;
            cursor: pointer;
            transition: background 0.15s, color 0.15s;
        }

        .gfe-side-tool-btn:hover {
            background: #f1f3f4;
            color: #202124;
        }

        .gfe-side-tool-btn.primary {
            color: #673ab7;
        }

        /* Upload preview box */
        .gfe-upload-preview-card {
            display: flex;
            align-items: center;
            gap: 1rem;
            margin-top: 1rem;
            padding: 1rem 1.25rem;
            border: 1px dashed #c0c4cc;
            border-radius: 0.5rem;
            background: #fafbfc;
        }

        .gfe-upload-icon-circle {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 2.75rem;
            height: 2.75rem;
            border-radius: 50%;
            background: #ede7f6;
            color: #673ab7;
            flex-shrink: 0;
        }

        .gfe-upload-title {
            font-size: 0.95rem;
            font-weight: 500;
            color: #202124;
        }

        .gfe-upload-desc {
            font-size: 0.8rem;
            color: #5f6368;
            margin-top: 0.15rem;
        }

        .gfe-error-badge {
            color: #d93025;
            font-size: 0.78rem;
            margin-top: 0.25rem;
        }

        .gfe-alert-error {
            background: #fce8e6;
            color: #c5221f;
            border-left: 4px solid #d93025;
            padding: 0.75rem 1rem;
            border-radius: 0.25rem;
            margin-bottom: 1rem;
            font-size: 0.875rem;
        }

        @media (max-width: 900px) {
            .gfe-floating-sidebar {
                position: fixed;
                left: auto;
                right: 1rem;
                bottom: 1.5rem;
                top: auto;
                flex-direction: row;
                width: auto;
                padding: 0.35rem 0.5rem;
                border-radius: 2rem;
                box-shadow: 0 4px 12px rgba(0,0,0,0.25);
            }
        }

        @media (max-width: 640px) {
            .gfe-appbar-center {
                display: none;
            }
            .gfe-question-row {
                grid-template-columns: 1fr;
            }
            .gfe-form-meta-box {
                grid-template-columns: 1fr;
            }
        }
    </style>

    <div class="google-forms-editor" x-data="{ activeTab: 'questions' }">
        <form id="company-setup-form-editor" wire:submit="{{ $editingForm ? 'save' : 'create' }}">
            <!-- Sticky Google Forms Top Bar -->
            <header class="gfe-appbar">
                <div class="gfe-appbar-left">
                    <svg class="gfe-icon-doc" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
                    </svg>
                    <div class="gfe-appbar-title-wrap">
                        <span class="gfe-appbar-title">{{ filled($data['title'] ?? null) ? $data['title'] : 'Untitled form' }}</span>
                        <span class="gfe-appbar-status">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                            All changes saved
                        </span>
                    </div>
                </div>

                <!-- Center Tabs: Questions, Responses, Settings -->
                <nav class="gfe-appbar-center" aria-label="Editor tabs">
                    <button
                        type="button"
                        class="gfe-tab"
                        :class="{ 'is-active': activeTab === 'questions' && !@json($isPreviewing) }"
                        @click="activeTab = 'questions'"
                    >
                        Questions
                    </button>
                    <button
                        type="button"
                        class="gfe-tab"
                        :class="{ 'is-active': activeTab === 'responses' }"
                        @click="activeTab = 'responses'"
                    >
                        Responses
                        <span class="gfe-badge">0</span>
                    </button>
                    <button
                        type="button"
                        class="gfe-tab"
                        :class="{ 'is-active': activeTab === 'settings' }"
                        @click="activeTab = 'settings'"
                    >
                        Settings
                    </button>
                </nav>

                <!-- Right Top Tools & Publish -->
                <div class="gfe-appbar-right">
                    <a class="gfe-top-icon-btn" href="{{ \App\Features\Registry\Filament\Resources\CompanySetupForms\CompanySetupFormResource::getUrl('index') }}" title="Back to list">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                    </a>
                    <button class="gfe-top-icon-btn" type="button" title="Customize theme">
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="7" r="1"/><circle cx="8" cy="11" r="1"/><circle cx="16" cy="11" r="1"/><circle cx="10" cy="16" r="1"/><circle cx="14" cy="16" r="1"/></svg>
                    </button>
                    <button class="gfe-top-icon-btn" type="button" wire:click="togglePreview" title="{{ $isPreviewing ? 'Exit preview' : 'Preview' }}">
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                    <button class="gfe-top-icon-btn" type="button" title="Undo">
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>
                    </button>
                    <button class="gfe-top-icon-btn" type="button" title="Redo">
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/></svg>
                    </button>

                    @unless ($isPreviewing)
                        <button class="gfe-publish-btn" type="submit">
                            {{ $editingForm ? 'Save changes' : 'Publish' }}
                        </button>
                    @else
                        <button class="gfe-publish-btn" type="button" wire:click="togglePreview">
                            Edit questions
                        </button>
                    @endunless
                </div>
            </header>

            <div class="gfe-container">
                <!-- Floating Google Forms Toolbar on the Right -->
                @unless ($isPreviewing)
                    <aside class="gfe-floating-sidebar" aria-label="Form editor tools">
                        <button class="gfe-side-tool-btn primary" type="button" title="Add question" wire:click="addQuestion('radio')">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/></svg>
                        </button>
                        <button class="gfe-side-tool-btn" type="button" title="Import questions" wire:click="addQuestion('text')">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M19 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h4l3 3 3-3h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-5 12h-4v-2h4v2zm2-4H8V8h8v2z"/></svg>
                        </button>
                        <button class="gfe-side-tool-btn" type="button" title="Add title and description" wire:click="addQuestion('textarea')">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M2.5 4v3h5v12h3V7h5V4h-13zm19 5h-9v3h3v7h3v-7h3V9z"/></svg>
                        </button>
                        <button class="gfe-side-tool-btn" type="button" title="Add image" wire:click="addQuestion('images')">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
                        </button>
                        <button class="gfe-side-tool-btn" type="button" title="Add document upload" wire:click="addQuestion('file')">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"/></svg>
                        </button>
                        <button class="gfe-side-tool-btn" type="button" title="Add section" wire:click="addQuestion('text')">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M3 5h18v2H3V5zm0 12h18v2H3v-2zM3 9h18v6H3V9z"/></svg>
                        </button>
                    </aside>
                @endunless

                @if ($errors->any())
                    <div class="gfe-alert-error" role="alert">
                        Please review the highlighted fields before saving your form.
                    </div>
                @endif

                <!-- Responses Tab View -->
                <div x-show="activeTab === 'responses'" style="display: none;">
                    <section class="gfe-card" style="padding: 2.5rem; text-align: center; color: #5f6368;">
                        <h2 style="font-size: 1.5rem; color: #202124; margin-bottom: 0.5rem;">0 Responses</h2>
                        <p>Not accepting responses yet. Publish and activate this setup form to receive seller submissions.</p>
                    </section>
                </div>

                <!-- Settings Tab View -->
                <div x-show="activeTab === 'settings'" style="display: none;">
                    <section class="gfe-card" style="padding: 1.5rem;">
                        <h2 style="font-size: 1.25rem; font-weight: 500; color: #202124; margin-bottom: 1rem;">Form Settings</h2>
                        <div style="display: flex; flex-direction: column; gap: 1.25rem;">
                            <label class="gfe-switch-row">
                                <span class="gfe-switch">
                                    <input type="checkbox" wire:model="data.is_active">
                                    <span class="gfe-switch-slider"></span>
                                </span>
                                <div>
                                    <div style="font-size: 0.95rem; font-weight: 500;">Make active for sellers & publish to dashboard</div>
                                    <div style="font-size: 0.8rem; color: #70757a;">When activated, this form is assigned to sellers of this company type and listed as a box on the dashboard.</div>
                                </div>
                            </label>
                        </div>
                    </section>
                </div>

                <!-- Questions Tab View (Main Google Forms Editor) -->
                <div x-show="activeTab === 'questions'">
                    <!-- Top Form Header Card (Untitled form) -->
                    <section class="gfe-card gfe-form-header-card">
                        <div class="gfe-form-header-body">
                            @if ($isPreviewing)
                                <h1 style="font-size: 2rem; font-weight: 500; margin: 0 0 0.5rem;">{{ $data['title'] ?: 'Untitled form' }}</h1>
                                <p style="color: #5f6368; font-size: 0.95rem; margin: 0 0 1rem;">{{ $data['description'] ?: 'Form description' }}</p>
                                <div style="display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.35rem 0.75rem; background: #e8eaf6; color: #283593; border-radius: 1rem; font-size: 0.825rem; font-weight: 600;">
                                    <span>Company Type: {{ $data['company_type'] ?? 'llp' }}</span>
                                </div>
                                <div style="color: #b3261e; font-size: 0.825rem; margin-top: 0.75rem;">* Indicates required question</div>
                            @else
                                <input
                                    class="gfe-form-title-input"
                                    type="text"
                                    maxlength="120"
                                    placeholder="Untitled form"
                                    wire:model.live.debounce.300ms="data.title"
                                    aria-label="Form title"
                                >
                                @error('data.title') <div class="gfe-error-badge">{{ $message }}</div> @enderror

                                <textarea
                                    class="gfe-form-desc-input"
                                    rows="2"
                                    maxlength="2000"
                                    placeholder="Form description"
                                    wire:model.live.debounce.300ms="data.description"
                                    aria-label="Form description"
                                ></textarea>
                                @error('data.description') <div class="gfe-error-badge">{{ $message }}</div> @enderror

                                <!-- Company Type (Custom enterable) & Active toggle -->
                                <div class="gfe-form-meta-box">
                                    <div class="gfe-meta-field">
                                        <label class="gfe-meta-label" for="company-type-input">
                                            Company Type (Select or type custom)
                                        </label>
                                        <input
                                            id="company-type-input"
                                            class="gfe-company-type-input"
                                            type="text"
                                            list="company-types-datalist"
                                            placeholder="e.g. LLP, Pvt Ltd, OPC, Sole Proprietorship, Partnership..."
                                            wire:model.live="data.company_type"
                                        >
                                        <datalist id="company-types-datalist">
                                            <option value="llp">LLP (Limited Liability Partnership)</option>
                                            <option value="pvt-ltd">Private Limited Company</option>
                                            <option value="opc">One Person Company (OPC)</option>
                                            <option value="section-8">Section 8 Company</option>
                                            <option value="nidhi">Nidhi Company</option>
                                            <option value="producer">Producer Company</option>
                                            <option value="sole-proprietorship">Sole Proprietorship</option>
                                            <option value="partnership">Partnership Firm</option>
                                            <option value="public-ltd">Public Limited Company</option>
                                        </datalist>
                                        <span class="gfe-meta-hint">
                                            Added company types will automatically display as cards/boxes on the marketplace dashboard.
                                        </span>
                                        @error('data.company_type') <div class="gfe-error-badge">{{ $message }}</div> @enderror
                                    </div>

                                    <div>
                                        <label class="gfe-switch-row" title="Make active for sellers & show on dashboard">
                                            <span class="gfe-switch">
                                                <input type="checkbox" wire:model="data.is_active">
                                                <span class="gfe-switch-slider"></span>
                                            </span>
                                            <span style="font-size: 0.85rem; font-weight: 500; color: #3c4043;">
                                                Make active
                                            </span>
                                        </label>
                                    </div>
                                </div>
                            @endif
                        </div>
                    </section>

                    <!-- Question Cards -->
                    @forelse (($data['fields'] ?? []) as $index => $field)
                        @php
                            $isActive = ! $isPreviewing && $activeQuestionIndex === $index;
                            $curType = $field['type'] ?? 'text';
                        @endphp
                        <section
                            class="gfe-card gfe-question-card {{ $isActive ? 'is-active' : '' }}"
                            @unless ($isPreviewing) wire:click="focusQuestion({{ $index }})" @endunless
                            x-data="{ showTypeMenu: false, showAdvanced: false }"
                        >
                            @unless ($isPreviewing)
                                <!-- Top Center Drag Handle ::: -->
                                <div class="gfe-drag-handle" title="Drag to reorder">
                                    <svg width="20" height="12" viewBox="0 0 20 12" fill="currentColor">
                                        <circle cx="5" cy="3" r="1.5"/><circle cx="10" cy="3" r="1.5"/><circle cx="15" cy="3" r="1.5"/>
                                        <circle cx="5" cy="9" r="1.5"/><circle cx="10" cy="9" r="1.5"/><circle cx="15" cy="9" r="1.5"/>
                                    </svg>
                                </div>
                            @endunless

                            <!-- Section Header Caption if present -->
                            @if (filled($field['section'] ?? null) && ($index === 0 || ($data['fields'][$index - 1]['section'] ?? '') !== $field['section']))
                                <div style="font-size: 0.78rem; font-weight: 600; text-transform: uppercase; color: #673ab7; margin-bottom: 0.5rem; letter-spacing: 0.04em;">
                                    {{ $field['section'] }}
                                </div>
                            @endif

                            <!-- Question Title Row & Question Type Selector -->
                            <div class="gfe-question-row">
                                <!-- Left: Question Title Input with Inline Image Icon -->
                                <div>
                                    @if ($isPreviewing)
                                        <div style="font-size: 1.05rem; font-weight: 500; color: #202124;">
                                            {{ $field['label'] ?: 'Untitled Question' }}
                                            @if ($field['required'] ?? false)
                                                <span style="color: #b3261e;"> *</span>
                                            @endif
                                        </div>
                                    @else
                                        <div class="gfe-question-title-wrap">
                                            <input
                                                class="gfe-question-title-input"
                                                type="text"
                                                maxlength="120"
                                                placeholder="Untitled Question"
                                                wire:model="data.fields.{{ $index }}.label"
                                                aria-label="Question {{ $index + 1 }} title"
                                            >
                                            <button class="gfe-input-media-btn" type="button" title="Add image to question">
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
                                            </button>
                                        </div>
                                        @error("data.fields.$index.label") <div class="gfe-error-badge">{{ $message }}</div> @enderror
                                    @endif
                                </div>

                                <!-- Right: Question Type Selector matching Google Forms Image 2 -->
                                @unless ($isPreviewing)
                                    <div class="gfe-type-selector" @click.away="showTypeMenu = false">
                                        <button
                                            type="button"
                                            class="gfe-type-trigger"
                                            @click="showTypeMenu = !showTypeMenu"
                                            aria-label="Select question type"
                                        >
                                            <span class="gfe-type-trigger-left">
                                                @if (in_array($curType, ['radio', 'business_type']))
                                                    <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"/><circle cx="12" cy="12" r="5"/></svg>
                                                @elseif ($curType === 'checkboxes')
                                                    <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10-4 4-2-2 1.41-1.41L13 14.17l2.59-2.58L17 13z"/></svg>
                                                @elseif ($curType === 'select')
                                                    <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 12l-4-4h8l-4 4z"/></svg>
                                                @elseif ($curType === 'textarea')
                                                    <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M4 5h16v2H4V5zm0 4h16v2H4V9zm0 4h16v2H4v-2zm0 4h10v2H4v-2z"/></svg>
                                                @elseif (in_array($curType, ['file', 'files', 'image', 'images']))
                                                    <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"/></svg>
                                                @elseif ($curType === 'date')
                                                    <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/></svg>
                                                @elseif ($curType === 'number')
                                                    <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14h-2v-4H8v-2h2V9h2v2h2v2h-2v4z"/></svg>
                                                @else
                                                    <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h16v2H4V9zm0 4h10v2H4v-2z"/></svg>
                                                @endif
                                                <span class="gfe-type-label">
                                                    {{ match ($curType) {
                                                        'text' => 'Short answer',
                                                        'textarea' => 'Paragraph',
                                                        'radio' => 'Multiple choice',
                                                        'checkboxes' => 'Checkboxes',
                                                        'select' => 'Drop-down',
                                                        'file', 'files' => 'Document upload',
                                                        'image', 'images' => 'Image upload',
                                                        'number' => 'Linear scale',
                                                        'date' => 'Date',
                                                        'category' => 'Category selector',
                                                        'industry' => 'Industry selector',
                                                        'business_type' => 'Type of sale',
                                                        default => 'Short answer',
                                                    } }}
                                                </span>
                                            </span>
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="color: #70757a;"><path d="M7 10l5 5 5-5z"/></svg>
                                        </button>

                                        <!-- Dropdown Menu items matching Image 2 -->
                                        <div class="gfe-type-menu" x-show="showTypeMenu" style="display: none;">
                                            <button type="button" class="gfe-type-item {{ $curType === 'text' ? 'is-selected' : '' }}" wire:click="changeQuestionType({{ $index }}, 'text')" @click="showTypeMenu = false">
                                                <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h16v2H4V9zm0 4h10v2H4v-2z"/></svg>
                                                <span>Short answer</span>
                                            </button>
                                            <button type="button" class="gfe-type-item {{ $curType === 'textarea' ? 'is-selected' : '' }}" wire:click="changeQuestionType({{ $index }}, 'textarea')" @click="showTypeMenu = false">
                                                <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M4 5h16v2H4V5zm0 4h16v2H4V9zm0 4h16v2H4v-2zm0 4h10v2H4v-2z"/></svg>
                                                <span>Paragraph</span>
                                            </button>

                                            <div class="gfe-type-divider"></div>

                                            <button type="button" class="gfe-type-item {{ $curType === 'radio' ? 'is-selected' : '' }}" wire:click="changeQuestionType({{ $index }}, 'radio')" @click="showTypeMenu = false">
                                                <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"/><circle cx="12" cy="12" r="5"/></svg>
                                                <span>Multiple choice</span>
                                            </button>
                                            <button type="button" class="gfe-type-item {{ $curType === 'checkboxes' ? 'is-selected' : '' }}" wire:click="changeQuestionType({{ $index }}, 'checkboxes')" @click="showTypeMenu = false">
                                                <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10-4 4-2-2 1.41-1.41L13 14.17l2.59-2.58L17 13z"/></svg>
                                                <span>Checkboxes</span>
                                            </button>
                                            <button type="button" class="gfe-type-item {{ $curType === 'select' ? 'is-selected' : '' }}" wire:click="changeQuestionType({{ $index }}, 'select')" @click="showTypeMenu = false">
                                                <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 12l-4-4h8l-4 4z"/></svg>
                                                <span>Drop-down</span>
                                            </button>

                                            <div class="gfe-type-divider"></div>

                                            <button type="button" class="gfe-type-item {{ in_array($curType, ['file', 'files']) ? 'is-selected' : '' }}" wire:click="changeQuestionType({{ $index }}, 'file')" @click="showTypeMenu = false">
                                                <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
                                                <span>Document upload</span>
                                            </button>
                                            <button type="button" class="gfe-type-item {{ in_array($curType, ['image', 'images']) ? 'is-selected' : '' }}" wire:click="changeQuestionType({{ $index }}, 'images')" @click="showTypeMenu = false">
                                                <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
                                                <span>Image upload</span>
                                            </button>

                                            <div class="gfe-type-divider"></div>

                                            <button type="button" class="gfe-type-item {{ $curType === 'number' ? 'is-selected' : '' }}" wire:click="changeQuestionType({{ $index }}, 'number')" @click="showTypeMenu = false">
                                                <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M4 11h16v2H4zm0-4h16v2H4zm0 8h16v2H4z"/></svg>
                                                <span>Linear scale</span>
                                            </button>
                                            <button type="button" class="gfe-type-item {{ $curType === 'date' ? 'is-selected' : '' }}" wire:click="changeQuestionType({{ $index }}, 'date')" @click="showTypeMenu = false">
                                                <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/></svg>
                                                <span>Date</span>
                                            </button>

                                            <div class="gfe-type-divider"></div>

                                            <button type="button" class="gfe-type-item {{ $curType === 'category' ? 'is-selected' : '' }}" wire:click="changeQuestionType({{ $index }}, 'category')" @click="showTypeMenu = false">
                                                <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M4 10h4V4H4v6zm6 10h4v-6h-4v6zm-6 0h4v-6H4v6zm6-10h4V4h-4v6zm6-6v6h4V4h-4zm0 16h4v-6h-4v6z"/></svg>
                                                <span>Category selector</span>
                                            </button>
                                            <button type="button" class="gfe-type-item {{ $curType === 'industry' ? 'is-selected' : '' }}" wire:click="changeQuestionType({{ $index }}, 'industry')" @click="showTypeMenu = false">
                                                <svg class="gfe-type-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z"/></svg>
                                                <span>Industry selector</span>
                                            </button>
                                        </div>
                                    </div>
                                @else
                                    <div style="font-size: 0.8rem; font-weight: 600; color: #5f6368; text-align: right;">
                                        {{ match ($curType) {
                                            'text' => 'Short answer',
                                            'textarea' => 'Paragraph',
                                            'radio' => 'Multiple choice',
                                            'checkboxes' => 'Checkboxes',
                                            'select' => 'Dropdown',
                                            'number' => 'Number',
                                            'file', 'files', 'image', 'images' => 'File upload',
                                            'date' => 'Date',
                                            default => 'Field',
                                        } }}
                                    </div>
                                @endunless
                            </div>

                            <!-- Question Content / Options (Radio, Checkbox, Select, Text, File) -->
                            @if (in_array($curType, ['radio', 'checkboxes', 'select', 'business_type']))
                                <div class="gfe-options-list">
                                    @foreach (($field['options'] ?? []) as $optionIndex => $option)
                                        <div class="gfe-option-row">
                                            @if ($curType === 'checkboxes')
                                                <div class="gfe-opt-square" aria-hidden="true"></div>
                                            @elseif ($curType === 'select')
                                                <div class="gfe-opt-num" aria-hidden="true">{{ $optionIndex + 1 }}.</div>
                                            @else
                                                <div class="gfe-opt-circle" aria-hidden="true"></div>
                                            @endif

                                            @if ($isPreviewing)
                                                <span style="font-size: 0.9rem; color: #202124;">{{ $option ?: 'Option' }}</span>
                                            @else
                                                <input
                                                    class="gfe-option-input"
                                                    type="text"
                                                    maxlength="120"
                                                    placeholder="Option {{ $optionIndex + 1 }}"
                                                    wire:model="data.fields.{{ $index }}.options.{{ $optionIndex }}"
                                                    aria-label="Option {{ $optionIndex + 1 }}"
                                                >
                                                <button
                                                    class="gfe-option-del"
                                                    type="button"
                                                    title="Remove option"
                                                    wire:click.stop="removeOption({{ $index }}, {{ $optionIndex }})"
                                                    aria-label="Remove option"
                                                >
                                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                                </button>
                                            @endif
                                        </div>
                                    @endforeach

                                    @unless ($isPreviewing)
                                        <!-- Add Option or Add "Other" Row (Matching Image 1 & 2) -->
                                        <div class="gfe-add-option-row">
                                            @if ($curType === 'checkboxes')
                                                <div class="gfe-opt-square" style="opacity: 0.6;" aria-hidden="true"></div>
                                            @elseif ($curType === 'select')
                                                <div class="gfe-opt-num" style="opacity: 0.6;" aria-hidden="true">{{ count($field['options'] ?? []) + 1 }}.</div>
                                            @else
                                                <div class="gfe-opt-circle" style="opacity: 0.6;" aria-hidden="true"></div>
                                            @endif
                                            <div>
                                                <button
                                                    type="button"
                                                    class="gfe-add-opt-link"
                                                    wire:click.stop="addOption({{ $index }})"
                                                >
                                                    Add option
                                                </button>
                                                <span> or </span>
                                                <button
                                                    type="button"
                                                    class="gfe-add-other-link"
                                                    wire:click.stop="addOtherOption({{ $index }})"
                                                >
                                                    Add "Other"
                                                </button>
                                            </div>
                                        </div>
                                        @error("data.fields.$index.options") <div class="gfe-error-badge">{{ $message }}</div> @enderror
                                    @endunless
                                </div>
                            @elseif ($curType === 'textarea')
                                <div class="gfe-text-placeholder-line long">
                                    {{ $isPreviewing ? 'Your answer' : 'Long-answer text' }}
                                </div>
                            @elseif (in_array($curType, ['file', 'files']))
                                <div class="gfe-upload-preview-card">
                                    <div class="gfe-upload-icon-circle">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
                                    </div>
                                    <div>
                                        <div class="gfe-upload-title">Document upload</div>
                                        <div class="gfe-upload-desc">Respondents will upload documents (PDF, DOCX, XLSX, etc.) to the server.</div>
                                    </div>
                                </div>
                            @elseif (in_array($curType, ['image', 'images']))
                                <div class="gfe-upload-preview-card">
                                    <div class="gfe-upload-icon-circle" style="background: #e8f0fe; color: #1967d2;">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
                                    </div>
                                    <div>
                                        <div class="gfe-upload-title">Image upload</div>
                                        <div class="gfe-upload-desc">Respondents will upload images (JPG, PNG, WebP) to the server.</div>
                                    </div>
                                </div>
                            @elseif ($curType === 'date')
                                <div class="gfe-text-placeholder-line">
                                    Month, day, year 📅
                                </div>
                            @else
                                <div class="gfe-text-placeholder-line">
                                    {{ $isPreviewing ? 'Your answer' : 'Short-answer text' }}
                                </div>
                            @endif

                            <!-- Bottom Card Actions (Duplicate, Delete, Required toggle, 3-dots) -->
                            @unless ($isPreviewing)
                                <div class="gfe-card-footer">
                                    <button
                                        class="gfe-footer-icon-btn"
                                        type="button"
                                        title="Move question up"
                                        wire:click.stop="moveQuestion({{ $index }}, -1)"
                                    >
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
                                    </button>
                                    <button
                                        class="gfe-footer-icon-btn"
                                        type="button"
                                        title="Move question down"
                                        wire:click.stop="moveQuestion({{ $index }}, 1)"
                                    >
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
                                    </button>
                                    <!-- Duplicate Icon -->
                                    <button
                                        class="gfe-footer-icon-btn"
                                        type="button"
                                        title="Duplicate"
                                        wire:click.stop="duplicateQuestion({{ $index }})"
                                    >
                                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                                    </button>

                                    <!-- Delete / Trash Icon -->
                                    <button
                                        class="gfe-footer-icon-btn is-danger"
                                        type="button"
                                        title="Delete"
                                        wire:click.stop="removeQuestion({{ $index }})"
                                    >
                                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                                    </button>

                                    <div class="gfe-footer-vsep"></div>

                                    <!-- Required Toggle Switch -->
                                    <label class="gfe-required-wrap">
                                        <span>Required</span>
                                        <span class="gfe-switch">
                                            <input type="checkbox" wire:model="data.fields.{{ $index }}.required">
                                            <span class="gfe-switch-slider"></span>
                                        </span>
                                    </label>

                                    <!-- 3-dots More Options -->
                                    <button
                                        class="gfe-footer-icon-btn"
                                        type="button"
                                        title="More options"
                                        @click="showAdvanced = !showAdvanced"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
                                    </button>
                                </div>

                                <!-- Advanced Settings Drawer (toggled by 3-dots) -->
                                <div class="gfe-advanced-box" x-show="showAdvanced" style="display: none;">
                                    <div>
                                        <label class="gfe-meta-label" for="question-key-{{ $index }}">Field Key (System)</label>
                                        <input
                                            id="question-key-{{ $index }}"
                                            class="gfe-company-type-input"
                                            style="padding: 0.35rem 0.5rem; font-size: 0.85rem;"
                                            type="text"
                                            maxlength="63"
                                            pattern="[a-z][a-z0-9_]*"
                                            wire:model="data.fields.{{ $index }}.key"
                                        >
                                        @error("data.fields.$index.key") <div class="gfe-error-badge">{{ $message }}</div> @enderror
                                    </div>
                                    <div>
                                        <label class="gfe-meta-label" for="question-section-{{ $index }}">Section Heading</label>
                                        <input
                                            id="question-section-{{ $index }}"
                                            class="gfe-company-type-input"
                                            style="padding: 0.35rem 0.5rem; font-size: 0.85rem;"
                                            type="text"
                                            maxlength="120"
                                            wire:model="data.fields.{{ $index }}.section"
                                        >
                                        @error("data.fields.$index.section") <div class="gfe-error-badge">{{ $message }}</div> @enderror
                                    </div>
                                    <div style="grid-column: span 2;">
                                        <label class="gfe-switch-row" style="font-size: 0.85rem;">
                                            <input type="checkbox" wire:model="data.fields.{{ $index }}.visible_to_buyers">
                                            <span>Show answer on public listing to buyers</span>
                                        </label>
                                    </div>
                                </div>
                            @endunless
                        </section>
                    @empty
                        <section class="gfe-card" style="padding: 3rem; text-align: center; color: #5f6368;">
                            <p style="font-size: 1.1rem; margin-bottom: 1rem;">No questions yet.</p>
                            <button
                                class="gfe-publish-btn"
                                type="button"
                                wire:click="addQuestion('radio')"
                            >
                                + Add question
                            </button>
                        </section>
                    @endforelse
                </div>
            </div>
        </form>
    </div>
</x-filament-panels::page>
