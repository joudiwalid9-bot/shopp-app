import { useEffect, useState, useCallback } from 'react';

import { categoryApi, subCategoryApi } from '../../api';
import { errMessage } from '../../api/client';
import { Loading, Empty } from '../../components/State';
import { IconTrash, IconEdit } from '../../components/Icons';
import { AdminNav } from '../../components/AdminNav';
import { Select } from '../../components/Select';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import { usePrompt } from '../../context/PromptContext';

export default function AdminCategories() {
  const toast = useToast();
  const confirm = useConfirm();
  const prompt = usePrompt();
  const [cats, setCats] = useState(null);
  const [newCat, setNewCat] = useState('');
  const [subName, setSubName] = useState('');
  const [subCat, setSubCat] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setCats(null);
    categoryApi.list().then(setCats).catch(() => setCats([]));
  }, []);
  useEffect(load, [load]);

  async function addCategory(e) {
    e.preventDefault();
    if (!newCat.trim()) return;
    setBusy(true);
    try {
      await categoryApi.create(newCat.trim());
      setNewCat('');
      toast.success('Category added');
      load();
    } catch (e2) {
      toast.error(errMessage(e2));
    } finally {
      setBusy(false);
    }
  }

  async function addSub(e) {
    e.preventDefault();
    if (!subName.trim() || !subCat) {
      toast.error('A name and a parent category are required');
      return;
    }
    setBusy(true);
    try {
      await subCategoryApi.create(subName.trim(), subCat);
      setSubName('');
      toast.success('Subcategory added');
      load();
    } catch (e2) {
      toast.error(errMessage(e2));
    } finally {
      setBusy(false);
    }
  }

  async function delCategory(c) {
    const ok = await confirm({
      title: 'Delete category',
      message: `“${c.name}” and its empty subcategories will be deleted.`,
      confirmLabel: 'Delete',
    });
    if (!ok) return;
    try {
      await categoryApi.remove(c.id);
      toast.success('Category deleted');
      load();
    } catch (e) {
      toast.error(errMessage(e));
    }
  }

  async function delSub(s) {
    const ok = await confirm({
      title: 'Delete subcategory',
      message: `“${s.name}” will be deleted.`,
      confirmLabel: 'Delete',
    });
    if (!ok) return;
    try {
      await subCategoryApi.remove(s.id);
      toast.success('Subcategory deleted');
      load();
    } catch (e) {
      toast.error(errMessage(e));
    }
  }

  async function renameCategory(c) {
    const name = await prompt({
      title: 'Rename category',
      label: 'Category name',
      defaultValue: c.name,
      confirmLabel: 'Save',
    });
    if (!name || name.trim() === c.name) return;
    try {
      await categoryApi.update(c.id, name.trim());
      toast.success('Renamed');
      load();
    } catch (e) {
      toast.error(errMessage(e));
    }
  }

  async function renameSub(s) {
    const name = await prompt({
      title: 'Rename subcategory',
      label: 'Subcategory name',
      defaultValue: s.name,
      confirmLabel: 'Save',
    });
    if (!name || name.trim() === s.name) return;
    try {
      await subCategoryApi.update(s.id, { name: name.trim() });
      toast.success('Renamed');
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
          <h2>Categories</h2>
        </div>
        <AdminNav current="/admin/categories" />
      </div>

      <div className="charts" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 24 }}>
        <form className="panel" onSubmit={addCategory}>
          <h3 style={{ marginBottom: 12 }}>Add category</h3>
          <div className="row gap-s">
            <input
              className="input"
              placeholder="e.g. Men"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
            />
            <button className="btn btn-primary" disabled={busy}>
              Add
            </button>
          </div>
        </form>

        <form className="panel" onSubmit={addSub}>
          <h3 style={{ marginBottom: 12 }}>Add subcategory</h3>
          <div className="stack gap-s">
            <input
              className="input"
              placeholder="e.g. T-shirts"
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
            />
            <div className="row gap-s">
              <Select
                value={subCat}
                onChange={setSubCat}
                placeholder="Parent category…"
                ariaLabel="Parent category"
                options={(cats || []).map((c) => ({ value: c.id, label: c.name }))}
              />
              <button className="btn btn-primary" disabled={busy}>
                Add
              </button>
            </div>
          </div>
        </form>
      </div>

      {cats === null ? (
        <Loading />
      ) : cats.length === 0 ? (
        <Empty title="No categories yet">
          <p>Add one above to get started.</p>
        </Empty>
      ) : (
        <div className="stack gap-m">
          {cats.map((c) => (
            <div className="panel" key={c.id}>
              <div className="spread" style={{ marginBottom: c.subCategories?.length ? 12 : 0 }}>
                <h3>{c.name}</h3>
                <div className="row gap-s">
                  <button className="iconbtn" aria-label="Rename category" onClick={() => renameCategory(c)}>
                    <IconEdit size={17} />
                  </button>
                  <button className="iconbtn" aria-label="Delete category" onClick={() => delCategory(c)}>
                    <IconTrash size={17} />
                  </button>
                </div>
              </div>
              {c.subCategories?.length > 0 && (
                <div className="row gap-s" style={{ flexWrap: 'wrap' }}>
                  {c.subCategories.map((s) => (
                    <span className="chip" key={s.id} style={{ cursor: 'default', gap: 4 }}>
                      {s.name}
                      <button
                        className="iconbtn"
                        style={{ width: 24, height: 24 }}
                        aria-label={`Rename ${s.name}`}
                        onClick={() => renameSub(s)}
                      >
                        <IconEdit size={13} />
                      </button>
                      <button
                        className="iconbtn"
                        style={{ width: 24, height: 24 }}
                        aria-label={`Delete ${s.name}`}
                        onClick={() => delSub(s)}
                      >
                        <IconTrash size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
