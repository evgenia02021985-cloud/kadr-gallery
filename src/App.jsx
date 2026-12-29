import React, { useEffect, useState } from 'react'
import { Icon } from './Icon'
import examples from './gallery.json'
import { GalleryGrid, ImageViewer } from './Gallery'
import { ImageForm, GalleryFilters, Dialog } from './Controls'

const key = 'practice2.gallery.v1'
const clearFilters = { query: '', category: '', favoritesOnly: false }

function loadImages() {
  try {
    const saved = localStorage.getItem(key)
    if (saved === null) return examples
    const list = JSON.parse(saved)
    if (Array.isArray(list) && list.every(item =>
      typeof item?.title === 'string' && typeof item.imageUrl === 'string'
    )) return list
  } catch {
    return null
  }
  return null
}

export default function App() {
  const [initial] = useState(loadImages)
  const [images, setImages] = useState(initial ?? examples)
  const [warning, setWarning] = useState(initial === null)
  const [filters, setFilters] = useState(clearFilters)
  const [modal, setModal] = useState(null)

  useEffect(() => {
    if (initial === null) return
    try {
      localStorage.setItem(key, JSON.stringify(images))
      setWarning(false)
    } catch {
      setWarning(true)
    }
  }, [images, initial])

  const visible = images.filter(item =>
    item.title.toLowerCase().includes(filters.query.trim().toLowerCase()) &&
    (!filters.category || item.category === filters.category) &&
    (!filters.favoritesOnly || item.isFavorite)
  )

  function toggleFavorite(image) {
    setImages(images.map(item => item.id === image.id
      ? { ...item, isFavorite: !item.isFavorite } : item))
  }

  function close() {
    setModal(null)
  }

  function save(fields) {
    if (modal.image) {
      setImages(images.map(item => item.id === modal.image.id ? { ...item, ...fields } : item))
    } else {
      const now = new Date()
      const photo = { ...fields, id: String(now.getTime()), createdAt: now.toISOString(), isFavorite: false }
      setImages([photo, ...images])
      setFilters(clearFilters)
    }
    close()
  }

  function remove() {
    setImages(images.filter(item => item.id !== modal.image.id))
    close()
  }

  const edit = image => setModal({ type: 'form', image })
  const favorites = images.filter(item => item.isFavorite).length

  return <>
    <aside>
      <div className="brand"><Icon name="camera" />Кадр</div>
      <nav>
        <button aria-pressed={!filters.favoritesOnly} onClick={() => setFilters({ ...filters, favoritesOnly: false })}>
          <Icon name="grid" />Все фото <span>{images.length}</span>
        </button>
        <button aria-pressed={filters.favoritesOnly} onClick={() => setFilters({ ...filters, favoritesOnly: true })}>
          <Icon name="heart" />Избранное <span>{favorites}</span>
        </button>
      </nav>
    </aside>
    <main>
      <header>
        <h1>{filters.favoritesOnly ? 'Избранное' : 'Моя галерея'}</h1>
        <button className="primary" onClick={() => edit(null)}><Icon name="plus" />Добавить фото</button>
      </header>
      {warning && <p role="alert">Не удалось сохранить изменения в браузере. После обновления они могут пропасть.</p>}
      <GalleryFilters filters={filters} onChange={setFilters} />
      <div className="summary" aria-live="polite">
        Показано {visible.length} из {images.length}
        {(filters.query || filters.category || filters.favoritesOnly) &&
          <button onClick={() => setFilters(clearFilters)}>Сбросить фильтры</button>}
      </div>
      {visible.length ? <GalleryGrid items={visible} onFavorite={toggleFavorite}
        onOpen={image => setModal({ type: 'view', image })} onEdit={edit}
        onDelete={image => setModal({ type: 'delete', image })} /> :
        <section className="empty">
          <Icon name="camera" />
          <h2>{images.length ? 'Ничего не найдено' : 'Галерея пуста'}</h2>
          {images.length ? 'Попробуйте изменить поиск или сбросить фильтры.' : 'Нажмите «Добавить фото», чтобы начать.'}
        </section>}
    </main>
    {modal?.type === 'view' && <ImageViewer image={modal.image} onClose={close} onEdit={edit} />}
    {modal?.type === 'form' && <ImageForm initialData={modal.image} onSubmit={save} onClose={close} />}
    {modal?.type === 'delete' && <Dialog title="Удалить фото?" onClose={close}>
      <p>Фото «{modal.image.title}» исчезнет из галереи.</p>
      <footer><button onClick={close}>Отмена</button><button className="danger" onClick={remove}>Удалить</button></footer>
    </Dialog>}
  </>
}
