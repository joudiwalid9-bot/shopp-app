import { useEffect, useState, useCallback } from 'react';

import { productApi, categoryApi } from '../../api';
import { errMessage } from '../../api/client';
import { imageUrl, money } from '../../lib/format';
import { Loading, Empty } from '../../components/State';
import { Pagination } from '../../components/Pagination';
import { IconPlus, IconEdit, IconTrash, IconClose, IconImage } from '../../components/Icons';
import { AdminNav } from '../../components/AdminNav';
import { Select } from '../../components/Select';
import { Modal } from '../../components/Modal';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const emptyForm = { name: '', description: '', size: 'M', price: '', stock: '0', subCategory: '' };

export default function AdminProducts() {
  const toast = useToast();
  const confirm = useConfirm();
  const [page, setPage] = useState(1);
  const [res, setRes] = useState(null);
  const [cats, setCats] = useState([]);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);

  // Live preview of the chosen image; the object URL is revoked on change.
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const load = useCallback(() => {
    setRes(null);
    productApi
      .list({ page })
      .then(setRes)
      .catch(() => setRes({ data: [], totalPages: 0, page: 1 }));
  }, [page]);
  useEffect(load, [load]);
  useEffect(() => {
    categoryApi.list().then(setCats).catch(() => {});
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFile(null);
    setOpen(true);
  }
  function openEdit(p) {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description || '',
      size: p.size,
      price: String(p.price),
      stock: String(p.stock ?? 0),
      subCategory: p.subCategory?.id || p.subCategory || '',
    });
    setFile(null);
    setOpen(true);
  }
  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e) {
    e.preventDefault();
    if (!form.subCategory) {
      toast.error('Pick a subcategory');
      return;
    }
    if (!editing && !file) {
      toast.error('An image is required');
      return;
    }
    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('description', form.description);
    fd.append('size', form.size);
    fd.append('price', form.price);
    fd.append('stock', form.stock);
    fd.append('subCategory', form.subCategory);
    if (file) fd.append('image', file);

    setSaving(true);
    try {
      if (editing) {
        await productApi.update(editing.id, fd);
        toast.success('Product updated');
      } else {
        await productApi.create(fd);
        toast.success('Product created');
      }
      setOpen(false);
      load();
    } catch (e2) {
      toast.error(errMessage(e2));
    } finally {
      setSaving(false);
    }
  }

  async function remove(p) {
    const ok = await confirm({
      title: 'Delete product',
      message: `“${p.name}” will be permanently removed.`,
      confirmLabel: 'Delete',
    });
    if (!ok) return;
    try {
      await productApi.remove(p.id);
      toast.success('Product deleted');
      load();
    } catch (e) {
      toast.error(errMessage(e));
    }
  }

  return (
    <div className="wrap page">
      <div className="section-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h2>Products</h2>
        </div>
        <div className="row gap-s" style={{ flexWrap: 'wrap' }}>
          <AdminNav current="/admin/products" />
          <button className="btn btn-sm btn-primary" onClick={openCreate}>
            <IconPlus size={16} /> New product
          </button>
        </div>
      </div>

      {res === null ? (
        <Loading />
      ) : res.data.length === 0 ? (
        <Empty title="No products yet">
          <button className="btn btn-primary" onClick={openCreate}>
            Add your first
          </button>
        </Empty>
      ) : (
        <>
          <div className="card table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th />
                  <th>Name</th>
                  <th>Category</th>
                  <th>Size</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {res.data.map((p) => (
                  <tr key={p.id}>
                    <td>
                      {p.image ? (
                        <img className="thumb" src={imageUrl(p.image)} alt="" />
                      ) : (
                        <div className="thumb skeleton" />
                      )}
                    </td>
                    <td>
                      <strong>{p.name}</strong>
                    </td>
                    <td className="muted">{p.subCategory?.name || '—'}</td>
                    <td className="mono">{p.size}</td>
                    <td className="mono">{money(p.price)}</td>
                    <td>
                      <span className={`status ${p.stock > 0 ? 'delivered' : 'cancelled'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td>
                      <div className="row gap-s">
                        <button className="iconbtn" aria-label="Edit" onClick={() => openEdit(p)}>
                          <IconEdit size={17} />
                        </button>
                        <button className="iconbtn" aria-label="Delete" onClick={() => remove(p)}>
                          <IconTrash size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={res.page} totalPages={res.totalPages} onPage={setPage} />
        </>
      )}

      {open && (
        <Modal onClose={() => setOpen(false)} ariaLabel={editing ? 'Edit product' : 'New product'}>
            <div className="spread" style={{ marginBottom: 12 }}>
              <h3>{editing ? 'Edit product' : 'New product'}</h3>
              <button className="iconbtn" aria-label="Close" onClick={() => setOpen(false)}>
                <IconClose size={20} />
              </button>
            </div>
            <form onSubmit={submit} className="stack gap-m">
              <div className="field">
                <label>Name</label>
                <input
                  className="input"
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label>Description</label>
                <textarea
                  className="textarea"
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                />
              </div>
              <div className="row gap-m" style={{ alignItems: 'flex-start' }}>
                <div className="field" style={{ flex: 1 }}>
                  <label>Size</label>
                  <Select
                    ariaLabel="Size"
                    value={form.size}
                    onChange={(v) => setField('size', v)}
                    options={SIZES.map((s) => ({ value: s, label: s }))}
                  />
                </div>
                <div className="field" style={{ flex: 1 }}>
                  <label>Price</label>
                  <input
                    className="input"
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={(e) => setField('price', e.target.value)}
                    required
                  />
                </div>
                <div className="field" style={{ flex: 1 }}>
                  <label>Stock</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setField('stock', e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label>Subcategory</label>
                <Select
                  ariaLabel="Subcategory"
                  placeholder="Choose…"
                  value={form.subCategory}
                  onChange={(v) => setField('subCategory', v)}
                  groups={cats.map((c) => ({
                    label: c.name,
                    options: (c.subCategories || []).map((s) => ({ value: s.id, label: s.name })),
                  }))}
                />
              </div>
              <div className="field">
                <label>
                  Image{' '}
                  {editing && <span className="muted">(leave empty to keep the current one)</span>}
                </label>
                <label className="filepick">
                  <input
                    className="filepick-input"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files[0] || null)}
                  />
                  {preview || editing?.image ? (
                    <img className="filepick-thumb" src={preview || imageUrl(editing.image)} alt="" />
                  ) : (
                    <span className="filepick-ph">
                      <IconImage size={22} />
                    </span>
                  )}
                  <span className="filepick-text">
                    <strong>{file ? file.name : editing ? 'Current image' : 'Choose an image'}</strong>
                    <span className="muted">
                      {file ? `${Math.round(file.size / 1024)} KB` : 'PNG or JPG · click to browse'}
                    </span>
                  </span>
                  <span className="btn btn-sm btn-ghost filepick-btn">Browse</span>
                </label>
              </div>
              <div className="row" style={{ justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn" onClick={() => setOpen(false)}>
                  Cancel
                </button>
                <button className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editing ? 'Save changes' : 'Create product'}
                </button>
              </div>
            </form>
        </Modal>
      )}
    </div>
  );
}
