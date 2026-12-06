import { h } from '../js/modules/utils.js';
import { relations } from './config.js';

export function identity(sheet, mode, submit, switchMode) {
  const create = mode === 'create';
  const name = h('input', {name:'alias', id:'tdc-alias', required:true, autocapitalize:'none', spellcheck:'false', autocomplete:'off', autofocus:true});
  const relation = h('select', {id:'tdc-relation', required:true},
    h('option', {value:''}, 'Chọn quan hệ'), relations.map(([label]) => h('option', {value:label}, label)));
  const meaning = h('p');
  const info = h('details', {class:'tdc-info'}, h('summary', {}, h('span', {'aria-hidden':'true'}, 'ⓘ '), 'Ý nghĩa quan hệ'), meaning);
  const explain = () => {
    const row = relations.find(([label]) => label === relation.value);
    meaning.textContent = row ? row[1] + ' · ' + row[2] : 'Chọn quan hệ để xem giải nghĩa.';
  };
  relation.addEventListener('change', explain);
  explain();
  const error = h('p', {class:'tdc-error', role:'alert'});
  const action = h('button', {class:'tdc-primary', type:'submit'}, create ? 'Khắc danh lên ngọc bài' : 'Tái nhập bí cảnh');
  const form = h('form', {}, h('label', {for:'tdc-alias'}, 'Danh xưng'), name,
    create && [h('label', {for:'tdc-relation'}, 'Đạo hữu là gì của HUB?'), relation, info], error, action);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (action.disabled) return;
    action.disabled = true;
    try { await submit(name.value, create ? relation.value : undefined); }
    catch (err) { error.textContent = err.message; name.focus(); }
    finally { action.disabled = false; }
  });
  sheet.replaceChildren(h('p',{class:'tdc-kicker'}, 'Bản Mệnh Ngọc Bài'),
    h('h2',{id:'tdc-dialog-title'},create ? 'Khai mở danh xưng' : 'Tái nhập bí cảnh'),
    h('p',{},'Dùng 1–64 chữ cái không dấu hoặc chữ số. Ai biết danh xưng cũng có thể mở ngọc bài, xem số dư và điểm danh thay bạn.'), form,
    h('button',{type:'button',class:'tdc-link',onclick:switchMode},create ? 'Đã có ngọc bài? Tái nhập' : 'Khai mở danh xưng mới'));
}
