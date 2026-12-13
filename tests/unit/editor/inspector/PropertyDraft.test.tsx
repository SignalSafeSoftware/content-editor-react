

import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { afterEach, expect, it, vi } from 'vitest';

import { PropertyField } from "../../../../src/editor/inspector/PropertyField";

afterEach(cleanup);

it('uses shared property controls and preserves invalid numeric draft input',()=>{
 const change=vi.fn();const view=render(<PropertyField<number> field={{type:'number',min:1,max:10,step:1}} value={2} onChange={change}/>);
 fireEvent.change(screen.getByRole('spinbutton'),{target:{value:'3'}});expect(change).toHaveBeenCalledWith(3);
 fireEvent.change(screen.getByRole('spinbutton'),{target:{value:''}});expect(change).toHaveBeenCalledTimes(1);
 view.rerender(<PropertyField<string> field={{type:'select',options:[{label:'One',value:'one'}]}} value="one" onChange={change}/>);
 fireEvent.change(screen.getByRole('combobox'),{target:{value:'one'}});expect(change).toHaveBeenCalledWith('one');
});
