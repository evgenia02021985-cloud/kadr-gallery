import React, { useState } from 'react'
import { Dialog } from './Controls'
import { Icon } from './Icon'



function ImageFallback({ onRetry, onEdit }) {
  return <div className="fallback">
    Не удалось загрузить изображение
    <button onClick={onEdit}>Изменить ссылку</button>
    <button onClick={onRetry}>Повторить</button>
  </div>
}

function Photo({ image, onEdit, onOpen }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <ImageFallback onRetry={() => setFailed(false)} onEdit={() => onEdit(image)} />
  const picture = <img src={image.imageUrl} alt={image.title} onError={() => setFailed(true)} />
  return onOpen ? <button className="preview" onClick={() => onOpen(image)}>{picture}</button> : picture
}

function ImageCard({ image, onFavorite, onEdit, onDelete, onOpen }) {
  return <article>
    <Photo key={image.imageUrl} image={image} onEdit={onEdit} onOpen={onOpen} />
    <button className="heart" aria-pressed={image.isFavorite} onClick={() => onFavorite(image)}
      aria-label={'Избранное — ' + image.title}><Icon name="heart" /></button>
    <h2>{image.title}</h2>
    <div className="actions">
      <small>{image.category}</small>
      <button title="Изменить" onClick={() => onEdit(image)}><Icon name="edit" /></button>
      <button title="Удалить" onClick={() => onDelete(image)}><Icon name="trash" /></button>
    </div>
  </article>
}

export function GalleryGrid({ items, ...actions }) {
  return <div className="grid">
    {items.map(image => <ImageCard key={image.id} image={image} {...actions} />)}
  </div>
}

export function ImageViewer({ image, onEdit, onClose }) {
  return <Dialog title={image.title} onClose={onClose} wide>
    <p>{image.category}</p>
    <Photo image={image} onEdit={onEdit} />
  </Dialog>
}
