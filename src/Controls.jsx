import React, { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

const categories = ['Природа', 'Город', 'Архитектура', 'Другое']
const choices = categories.map(name => <option key={name}>{name}</option>)

export function GalleryFilters({ filters, onChange }) {
  return <div className="filters">
    <label className="search"><Icon name="search" />
      <input type="search" placeholder="Поиск по названию" aria-label="Поиск по названию"
        value={filters.query} onChange={e => onChange({ ...filters, query: e.target.value })} />
    </label>
    <select aria-label="Категория" value={filters.category}
      onChange={e => onChange({ ...filters, category: e.target.value })}>
      <option value="">Все категории</option>{choices}
    </select>
    <label className="check"><input type="checkbox" checked={filters.favoritesOnly}
      onChange={e => onChange({ ...filters, favoritesOnly: e.target.checked })} />
      Только избранное
    </label>
  </div>
}

export function Dialog({ title, onClose, wide, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const element = ref.current
    element.showModal()
    return () => element.close()
  }, [])
  return <dialog ref={ref} className={wide ? 'wide' : ''} onCancel={onClose} aria-labelledby="heading">
    <header><h2 id="heading">{title}</h2><button aria-label="Закрыть" onClick={onClose}>×</button></header>
    {children}
  </dialog>
}

function validUrl(value) {
  try {
    const url = new URL(value)
    return /^https?:\/\//i.test(value) && Boolean(url.hostname)
  } catch {
    return false
  }
}

export function ImageForm({ initialData, onSubmit, onClose }) {
  const [error, setError] = useState('')
  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const title = form.get('title').trim()
    const imageUrl = form.get('imageUrl').trim()
    const category = form.get('category')
    if (!title || title.length > 80) return setError('Введите название от 1 до 80 символов.')
    if (imageUrl !== initialData?.imageUrl && !validUrl(imageUrl)) {
      return setError('Ссылка должна начинаться с http:// или https:// и содержать адрес сайта.')
    }
    if (!categories.includes(category)) return setError('Выберите категорию.')
    onSubmit({ title, imageUrl, category })
  }

  return <Dialog title={initialData ? 'Изменить фото' : 'Новое фото'} onClose={onClose}>
    <form onSubmit={submit}>
      <label>Название<input name="title" defaultValue={initialData?.title} placeholder="Например, Летний вечер" /></label>
      <label>Ссылка на изображение<input name="imageUrl" defaultValue={initialData?.imageUrl} placeholder="https://" /></label>
      <label>Категория<select name="category" defaultValue={initialData?.category || ''}>
        <option value="">Выберите категорию</option>{choices}
      </select></label>
      {error && <p role="alert">{error}</p>}
      <footer><button type="button" onClick={onClose}>Отмена</button>
        <button className="primary">Сохранить</button></footer>
    </form>
  </Dialog>
}
