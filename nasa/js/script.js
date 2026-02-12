const API_KEY = 'opTnjtoU4SpcD2mkdWUyIzwYBfs8WbTCuvZldsXt';
const API_URL = 'https://api.nasa.gov/planetary/apod';

let likedImages = JSON.parse(localStorage.getItem('likedNasaImages')) || {};

window.addEventListener('DOMContentLoaded', fetchSpaceGallery);

async function fetchSpaceGallery() {
    try {
    const dates = generateDateRange(15);
    const items = [];
    
    for (let i = 0; i < dates.length; i++) {
        try {
        const response = await fetch(`${API_URL}?api_key=${API_KEY}&date=${dates[i]}`);
        
        if (response.ok) {
            const data = await response.json();
            
            if (data.media_type === 'image' && data.url) {
            items.push(data);
            }
        }
        
        if (i < dates.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 80));
        }
        } catch (err) {
        console.warn(`Failed to fetch date ${dates[i]}:`, err);
        }
    }
    
    if (items.length === 0) {
        throw new Error('No images could be loaded');
    }
    
    displayImages(items);
    } catch (error) {
    console.error('Gallery error:', error);
    document.querySelector('.loader').textContent = 'Failed to load images';
    }
}

function generateDateRange(count) {
    const dates = [];
    const today = new Date();
    today.setDate(today.getDate() - 1);
    
    for (let i = 0; i < count; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i * 8);
    dates.push(date.toISOString().split('T')[0]);
    }
    
    return dates;
}

function displayImages(items) {
    const gallery = document.getElementById('gallery');
    gallery.innerHTML = '';
    
    items.forEach(item => {
    const dateObj = new Date(item.date);
    const formattedDate = dateObj.toISOString().split('T')[0];
    const isLiked = likedImages[item.date] || false;
    
    const description = item.explanation 
        ? item.explanation
        : 'Stunning space imagery from NASA archives';
    
    const card = document.createElement('div');
    card.innerHTML = `
        <div class="image-container">
        <img src="${item.url}" alt="${item.title || 'NASA APOD'}" class="apod-image">
        <div class="image-credit">
        </div>
        </div>
        
        <div class="date">${formattedDate}</div>
        
        ${item.title ? `<h2 class="title">${item.title}</h2>` : ''}
        
        <p class="description">${description}</p>
        
        <button class="like-btn ${isLiked ? 'liked' : ''}" data-date="${item.date}">
        Like
        </button>
    `;
    
    gallery.appendChild(card);
    });
    
    document.querySelectorAll('.like-btn').forEach(btn => {
    btn.addEventListener('click', toggleLike);
    });
}

function toggleLike(event) {
    const btn = event.target;
    const date = btn.dataset.date;
    const isLiked = btn.classList.contains('liked');
    
    if (isLiked) {
    btn.classList.remove('liked');
    delete likedImages[date];
    } else {
    btn.classList.add('liked');
    likedImages[date] = true;
    }
    
    localStorage.setItem('likedNasaImages', JSON.stringify(likedImages));
}