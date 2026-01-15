/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import './colorPicker.css';
import { PixelRatio } from '../../../../base/browser/pixelRatio.js';
import * as dom from '../../../../base/browser/dom.js';
import { Widget } from '../../../../base/browser/ui/widget.js';
import { ColorPickerModel } from './colorPickerModel.js';
import { IEditorHoverColorPickerWidget } from '../../hover/browser/hoverTypes.js';
import { IThemeService } from '../../../../platform/theme/common/themeService.js';
import { ColorPickerBody } from './colorPickerParts/colorPickerBody.js';
import { ColorPickerHeader } from './colorPickerParts/colorPickerHeader.js';
import { ColorPickerWidgetType } from './colorPickerParticipantUtils.js';
import { IContextKey, IContextKeyService } from '../../../../platform/contextkey/common/contextkey.js';

const $ = dom.$;

export class ColorPickerWidget extends Widget implements IEditorHoverColorPickerWidget {

	private static readonly ID = 'editor.contrib.colorPickerWidget';
	private readonly _domNode: HTMLElement;
	private colorPickerFocused: IContextKey<boolean>;
	private focusedElement: 'saturation' | 'hue' | 'opacity' | 'header' = 'saturation';

	body: ColorPickerBody;
	header: ColorPickerHeader;

	constructor(container: Node, readonly model: ColorPickerModel, private pixelRatio: number, themeService: IThemeService, type: ColorPickerWidgetType, @IContextKeyService contextKeyService?: IContextKeyService) {
		super();

		this._register(PixelRatio.getInstance(dom.getWindow(container)).onDidChange(() => this.layout()));

		this._domNode = $('.colorpicker-widget');
		this._domNode.tabIndex = 0;
		this.domNode.focus();

		container.appendChild(this._domNode);

		this.header = this._register(new ColorPickerHeader(this._domNode, this.model, themeService, type));
		this.body = this._register(new ColorPickerBody(this._domNode, this.model, this.pixelRatio, type));


		if (contextKeyService) {
			this.colorPickerFocused = contextKeyService.createKey('colorPickerFocused', false);

			this._register(dom.addDisposableListener(this._domNode, dom.EventType.FOCUS_IN, (e: KeyboardEvent) => {
				this.colorPickerFocused = contextKeyService.createKey('colorPickerFocused', true);
			}));

			this._register(dom.addDisposableListener(this._domNode, dom.EventType.FOCUS_OUT, (e: KeyboardEvent) => {
				this.colorPickerFocused = contextKeyService.createKey('colorPickerFocused', false);
			}));

			this._register(dom.addDisposableListener(this._domNode, dom.EventType.KEY_DOWN, (e: KeyboardEvent) => {

				if (['Shift'].includes(e.key)) {
					switch (this.focusedElement) {
						case 'saturation':
							this.focusedElement = 'hue';
							break;
						case 'hue':
							this.focusedElement = 'opacity';
							break;
						case 'opacity':
							this.focusedElement = 'header';
							break;
						case 'header':
							this.focusedElement = 'saturation';
							break;
					}
				}
				if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
					switch (this.focusedElement) {
						case 'saturation':
							this.body.saturationBox.onKeyDown(e);
							break;
						case 'hue':
							//this.body.hueStrip.focus();
							break;
						case 'opacity':
							//this.body.opacityStrip.focus();
							break;
						case 'header':
							//this.header.focus();
							break;
					}
				}
				//console.log('Color picker: ', this.focusedElement);
			}));
		}

		this._register(dom.addDisposableListener(this._domNode, dom.EventType.KEY_UP, (e: KeyboardEvent) => {

			if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
				switch (this.focusedElement) {
					case 'saturation':
						this.body.saturationBox.onKeyUp(e);
						break;
					case 'hue':
						//this.body.hueStrip.focus();
						break;
					case 'opacity':
						//this.body.opacityStrip.focus();
						break;
					case 'header':
						//this.header.focus();
						break;
				}
			}
			console.log('Color picker: ', this.focusedElement);
		}));

	}

	getId(): string {
		return ColorPickerWidget.ID;
	}

	layout(): void {
		this.body.layout();
	}

	get domNode(): HTMLElement {
		return this._domNode;
	}
}
