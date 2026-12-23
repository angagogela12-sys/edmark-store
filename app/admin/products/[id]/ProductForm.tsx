'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { CATEGORIES, productPhoto, type Product } from '@/lib/catalogue';
import { saveProduct, type FormState } from '../../actions';

// Phone photos are huge; shrink them here so uploading is quick on mobile data.
async function shrink(file: File): Promise<File> {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.86));
  if (!blob) throw new Error('no image');
  return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
}

export default function ProductForm({ product }: { product: Product | null }) {
  const [state, setState] = useState<FormState>({});
  const [busy, begin] = useTransition();
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState(product ? productPhoto(product).src : null);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try { const small = await shrink(file); setPhoto(small); setPreview(URL.createObjectURL(small)); setState({}); }
    catch { setState({ error: 'That photo could not be opened. Please try a JPG or PNG.' }); }
  }
  // Submitted by hand rather than with action=, so a mistake doesn't empty the form.
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (photo) form.set('photo', photo);
    begin(async () => { const r = await saveProduct({}, form); if (r?.error) setState(r); });
  }
  return (
    <form onSubmit={submit} className="space-y-6">
      <input type="hidden" name="id" value={product?.id ?? ''} />
      <input type="hidden" name="stock_was" value={product?.stock ?? ''} />
      <div className="flex flex-wrap items-center gap-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {preview && <img src={preview} alt="" className="w-36 h-36 rounded-3xl object-contain bg-mist" />}
        <div className="flex-1 basis-60"><label className="label" htmlFor="file">Photo</label><input id="file" type="file" accept="image/*" onChange={pick} className="w-full" /><p className="text-soft mt-2">Choose one from your phone. A square photo by a window looks best.</p></div>
      </div>
      <div><label className="label" htmlFor="name">Name</label><input className="field" id="name" name="name" defaultValue={product?.name} maxLength={120} required /></div>
      <div className="grid sm:grid-cols-3 gap-5">
        <div><label className="label" htmlFor="price">Price in rand</label><input className="field" id="price" name="price" inputMode="decimal" placeholder="249" defaultValue={product?.price_cents ? String(product.price_cents / 100) : ''} /></div>
        <div><label className="label" htmlFor="stock">How many left</label><input className="field" id="stock" name="stock" inputMode="numeric" defaultValue={product?.stock ?? ''} /></div>
        <div><label className="label" htmlFor="category">Category</label><select className="field" id="category" name="category" defaultValue={product?.category ?? 'drink'}>{CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select></div>
      </div>
      <p className="text-soft">No price means &ldquo;Price coming soon&rdquo; and nobody can buy it. Leave &ldquo;how many left&rdquo; empty if you don&rsquo;t want to count stock.</p>
      <div><label className="label" htmlFor="description">One line about it</label><input className="field" id="description" name="description" defaultValue={product?.description} maxLength={300} /></div>
      <div><label className="label" htmlFor="details">More details</label><textarea className="field" id="details" name="details" rows={5} defaultValue={product?.details} maxLength={5000} /></div>
      <label className="choice"><input type="checkbox" name="visible" defaultChecked={product?.in_stock ?? true} /><span>Show this in the shop</span></label>
      <p role="alert" className="text-red-800">{state.error}</p>
      <div className="flex flex-wrap gap-3"><button className="btn" disabled={busy}>{busy ? 'Saving' : 'Save'}</button><Link href="/admin/products" className="btn-quiet">Back</Link></div>
    </form>
  );
}
