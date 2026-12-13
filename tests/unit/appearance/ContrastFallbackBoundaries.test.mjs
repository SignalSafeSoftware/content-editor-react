import { afterEach, expect, it, vi } from 'vitest';
import { observeControlContrast } from "../../../src/appearance/contrast/useDropdownContrast";
import { correctControlBackgroundIcon } from "../../../src/appearance/contrast/controlBackgroundIconContrast";
import * as contrast from "../../../src/appearance/contrast/dropdownContrast";
import { installCanvasRasterizer } from '../../support/appearance/canvasRasterizer';
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();globalThis.document.body.replaceChildren();});
it('repairs dim placeholder and file-button ink within a disabled fieldset and restores author styles', () => {
 installCanvasRasterizer();
 const fieldset=globalThis.document.createElement('fieldset');
 const input=globalThis.document.createElement('input');input.placeholder='Hint';
 const file=globalThis.document.createElement('input');file.type='file';
 fieldset.append(input,file);globalThis.document.body.append(fieldset);
 const native=globalThis.getComputedStyle;
 vi.spyOn(globalThis,'getComputedStyle').mockImplementation((element,pseudo)=>{
  if(pseudo){const sample=globalThis.document.createElement('span');sample.style.cssText='color:rgb(230,230,230);background-color:white;opacity:1';return native(sample);}
  return native(element);
 });
 input.style.color='rgb(230,230,230)';input.style.backgroundColor='white';input.style.setProperty('--ink','currentcolor');
 const one=observeControlContrast(input,[['--ink','--fill']]);
 const two=observeControlContrast(file,[['--ink','--fill']]);
 expect(input.dataset.editorPlaceholderAdjusted).toBe('true');
 expect(file.dataset.editorFileButtonAdjusted).toBe('true');
 expect(input.style.getPropertyValue('--editor-placeholder-color')).toContain('rgb(');
 one.dispose();two.dispose();
 expect(input.style.getPropertyValue('--ink')).toBe('currentcolor');
 expect(input).not.toHaveAttribute('data-editor-placeholder-adjusted');
});
it('leaves an icon unchanged when the renderer cannot produce sufficient contrast',()=>{
 const context=installCanvasRasterizer();
 const element=globalThis.document.createElement('button');element.className='btn-close';element.style.cssText='opacity:.3;filter:grayscale(1)';
 element.style.backgroundImage=`url("data:image/svg+xml,${encodeURIComponent('<svg><path fill="white" /></svg>')}")`;
 globalThis.document.body.append(element);
 vi.spyOn(context,'getImageData').mockReturnValue({data:new Uint8ClampedArray([255,255,255,255]),width:1,height:1,colorSpace:'srgb'});
 const before=element.style.backgroundImage;
 correctControlBackgroundIcon(element,[255,255,255],context);
 expect(element.style.backgroundImage).toBe(before);
 expect(element.style.opacity).toBe('0.3');
});
it('retains the original icon when color correction cannot supply a replacement',()=>{
 const context=installCanvasRasterizer();
 const element=globalThis.document.createElement('button');element.className='btn-close';element.style.cssText='opacity:1;filter:none';
 element.style.backgroundImage=`url("data:image/svg+xml,${encodeURIComponent('<svg><path fill="white" /></svg>')}")`;
 globalThis.document.body.append(element);
 vi.spyOn(contrast,'readableDropdownColor').mockReturnValue(null);
 const before=element.style.backgroundImage;
 correctControlBackgroundIcon(element,[255,255,255],context);
 expect(element.style.backgroundImage).toBe(before);
});
