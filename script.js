
/*
===========================================================
Autor: Cristian M. Veliz Cano
Proyecto: MusicFlow - Reproductor de Música Web
Versión: Web v1.0
Año: 2026

Descripción:
Reproductor de música moderno basado en tecnologías web
que permite reproducir archivos de audio directamente
desde el navegador sin necesidad de instalar software.

Diseñado con una interfaz visual elegante inspirada en
reproductores modernos y con animación de vinilo.
Licencia:

Uso educativo y personal.

Desarrollado por:
Cristian M. Veliz Cano

===========================================================
*/

// Music Player Application
class MusicPlayer {
    constructor() {
        this.audioPlayer = document.getElementById('audioPlayer');
        this.playBtn = document.getElementById('playBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.shuffleBtn = document.getElementById('shuffleBtn');
        this.repeatBtn = document.getElementById('repeatBtn');
        this.progressSlider = document.getElementById('progressSlider');
        this.progressTrack = document.getElementById('progressTrack');
        this.volumeSlider = document.getElementById('volumeSlider');
        this.volumeBtn = document.getElementById('volumeBtn');
        this.volumeValue = document.getElementById('volumeValue');
        this.currentTimeEl = document.getElementById('currentTime');
        this.totalTimeEl = document.getElementById('totalTime');
        this.songTitle = document.getElementById('songTitle');
        this.artistName = document.getElementById('artistName');
        this.albumArt = document.getElementById('albumArt');
        this.vinylRecord = document.getElementById('vinylRecord');
        this.playlistContainer = document.getElementById('playlistContainer');
        this.fileInput = document.getElementById('fileInput');
        this.addFileBtn = document.getElementById('addFileBtn');
        this.clearPlaylistBtn = document.getElementById('clearPlaylistBtn');
        this.themeToggle = document.getElementById('themeToggle');
        this.menuToggle = document.getElementById('menuToggle');
        this.playlistSection = document.getElementById('playlistSection');
        
        // Player state
        this.playlist = [];
        this.currentSongIndex = 0;
        this.isPlaying = false;
        this.isShuffle = false;
        this.repeatMode = 'none'; // 'none', 'one', 'all'
        this.currentVolume = 0.7;
        
        // Initialize
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSavedPlaylist();
        this.loadSavedTheme();
        this.updateVolumeDisplay();
    }
    
    setupEventListeners() {
        // Playback controls
        this.playBtn.addEventListener('click', () => this.togglePlay());
        this.prevBtn.addEventListener('click', () => this.playPrevious());
        this.nextBtn.addEventListener('click', () => this.playNext());
        this.shuffleBtn.addEventListener('click', () => this.toggleShuffle());
        this.repeatBtn.addEventListener('click', () => this.toggleRepeat());
        
        // Progress controls
        this.progressSlider.addEventListener('input', (e) => this.seekTo(e.target.value));
        this.audioPlayer.addEventListener('timeupdate', () => this.updateProgress());
        this.audioPlayer.addEventListener('loadedmetadata', () => this.updateDuration());
        this.audioPlayer.addEventListener('ended', () => this.handleSongEnd());
        
        // Volume controls
        this.volumeSlider.addEventListener('input', (e) => this.updateVolume(e.target.value));
        this.volumeBtn.addEventListener('click', () => this.toggleMute());
        
        // File controls
        this.addFileBtn.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
        this.clearPlaylistBtn.addEventListener('click', () => this.clearPlaylist());
        
        // Theme controls
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        this.menuToggle.addEventListener('click', () => this.togglePlaylist());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }
    
    togglePlay() {
        if (this.playlist.length === 0) {
            this.showToast('No hay canciones en la lista');
            return;
        }

        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }
    
    play() {
        const song = this.playlist[this.currentSongIndex];
        if (!song) return;

        this.audioPlayer.src = song.url;
        this.audioPlayer.play();
        this.isPlaying = true;
        this.updatePlayButton();
        this.updateNowPlaying();
        this.vinylRecord.classList.add('playing');
        this.highlightCurrentSong();
    }
    
    pause() {
        this.audioPlayer.pause();
        this.isPlaying = false;
        this.updatePlayButton();
        this.vinylRecord.classList.remove('playing');
    }
    
    playPrevious() {
        if (this.playlist.length === 0) return;

        if (this.isShuffle) {
            this.currentSongIndex = Math.floor(Math.random() * this.playlist.length);
        } else {
            this.currentSongIndex = (this.currentSongIndex - 1 + this.playlist.length) % this.playlist.length;
        }

        this.play();
    }

    playNext() {
        if (this.playlist.length === 0) return;

        if (this.isShuffle) {
            this.currentSongIndex = Math.floor(Math.random() * this.playlist.length);
        } else {
            this.currentSongIndex = (this.currentSongIndex + 1) % this.playlist.length;
        }

        this.play();
    }
    
    toggleShuffle() {
        this.isShuffle = !this.isShuffle;
        this.shuffleBtn.classList.toggle('active', this.isShuffle);
        this.showToast(this.isShuffle ? 'Aleatorio activado' : 'Aleatorio desactivado');
    }
    
    toggleRepeat() {
        const modes = ['none', 'one', 'all'];
        const currentIndex = modes.indexOf(this.repeatMode);
        this.repeatMode = modes[(currentIndex + 1) % modes.length];
        
        this.repeatBtn.classList.toggle('active', this.repeatMode !== 'none');
        
        const icons = {
            'none': 'fa-redo',
            'one': 'fa-redo-alt',
            'all': 'fa-redo'
        };
        
        this.repeatBtn.innerHTML = `<i class="fas ${icons[this.repeatMode]}"></i>`;
        
        const messages = {
            'none': 'Repetición desactivada',
            'one': 'Repetir canción',
            'all': 'Repetir lista'
        };
        
        this.showToast(messages[this.repeatMode]);
    }
    
    seekTo(value) {
        const seekTime = (value / 100) * this.audioPlayer.duration;
        this.audioPlayer.currentTime = seekTime;
    }
    
    updateProgress() {
        const progress = (this.audioPlayer.currentTime / this.audioPlayer.duration) * 100;
        this.progressSlider.value = progress || 0;
        this.progressTrack.style.width = `${progress}%`;
        this.currentTimeEl.textContent = this.formatTime(this.audioPlayer.currentTime);
    }
    
    updateDuration() {
        this.totalTimeEl.textContent = this.formatTime(this.audioPlayer.duration);
    }
    
    updateVolume(value) {
        this.currentVolume = value / 100;
        this.audioPlayer.volume = this.currentVolume;
        this.volumeValue.textContent = `${value}%`;
        this.updateVolumeIcon();
    }
    
    updateVolumeDisplay() {
        this.volumeSlider.value = this.currentVolume * 100;
        this.volumeValue.textContent = `${Math.round(this.currentVolume * 100)}%`;
        this.updateVolumeIcon();
    }
    
    updateVolumeIcon() {
        const icon = this.volumeBtn.querySelector('i');
        const volume = this.currentVolume * 100;
        
        if (volume === 0) {
            icon.className = 'fas fa-volume-mute';
        } else if (volume < 33) {
            icon.className = 'fas fa-volume-off';
        } else if (volume < 66) {
            icon.className = 'fas fa-volume-down';
        } else {
            icon.className = 'fas fa-volume-up';
        }
    }
    
    toggleMute() {
        if (this.currentVolume > 0) {
            this.previousVolume = this.currentVolume;
            this.currentVolume = 0;
        } else {
            this.currentVolume = this.previousVolume || 0.7;
        }
        
        this.updateVolumeDisplay();
    }
    
    handleSongEnd() {
        if (this.repeatMode === 'one') {
            this.play();
        } else if (this.repeatMode === 'all' || this.currentSongIndex < this.playlist.length - 1) {
            this.playNext();
        } else {
            this.pause();
            this.currentSongIndex = 0;
        }
    }
    
    async handleFileUpload(event) {
        const files = Array.from(event.target.files)
            .filter(file => file.type.startsWith('audio/'));

        for (const file of files) {
            await this.addSongToPlaylist(file);
        }

        this.renderPlaylist();
        this.savePlaylist();
        this.showToast(`${files.length} canción(es) agregada(s)`);
    }
    
    async addSongToPlaylist(file) {
        const url = URL.createObjectURL(file);

        const song = {
            id: Date.now() + Math.random(),
            title: file.name.replace(/\.[^/.]+$/, ''), // Nombre del archivo sin extensión
            artist: file.name.replace(/\.[^/.]+$/, ''), //'Desconocido', // No leemos artista
            url: url,
            duration: 0, // Se actualizará cuando se cargue el audio
            cover: null // No leemos portada
        };

        this.playlist.push(song);
        this.renderPlaylist();

        // Cargar duración del audio
        const audio = new Audio(url);
        audio.addEventListener('loadedmetadata', () => {
            song.duration = audio.duration;
            this.renderPlaylist();
        });
    }
        
    renderPlaylist() {
        this.playlistContainer.innerHTML = '';

        this.playlist.forEach((song, index) => {
            const item = document.createElement('div');
            item.className = 'playlist-item';
            item.dataset.index = index;

            if (index === this.currentSongIndex) {
                item.classList.add('active');
            }

            item.innerHTML = `
                <div class="playlist-item-info">
                    <div class="playlist-item-title">${song.title}</div>
                    <div class="playlist-item-artist">${song.artist}</div>
                </div>
                <span class="playlist-item-duration">${this.formatTime(song.duration)}</span>
                <button class="playlist-item-remove" data-id="${song.id}">
                    <i class="fas fa-times"></i>
                </button>
            `;

            item.addEventListener('click', (e) => {
                if (!e.target.closest('.playlist-item-remove')) {
                    this.playSong(index);
                }
            });

            const removeBtn = item.querySelector('.playlist-item-remove');
            removeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.removeSong(song.id);
            });

            this.playlistContainer.appendChild(item);
        });
    }
    
    playSong(index) {
        this.currentSongIndex = index;
        this.play();
    }
    
    removeSong(id) {
        const index = this.playlist.findIndex(song => song.id === id);
        if (index !== -1) {
            const wasCurrentSong = index === this.currentSongIndex;
            
            this.playlist.splice(index, 1);
            
            if (wasCurrentSong) {
                if (this.playlist.length > 0) {
                    if (this.currentSongIndex >= this.playlist.length) {
                        this.currentSongIndex = this.playlist.length - 1;
                    }
                    this.play();
                } else {
                    this.pause();
                    this.resetPlayer();
                }
            } else if (index < this.currentSongIndex) {
                this.currentSongIndex--;
            }
            
            this.renderPlaylist();
            this.savePlaylist();
            this.showToast('Canción eliminada');
        }
    }
    
    clearPlaylist() {
        if (this.playlist.length === 0) {
            this.showToast('La lista ya está vacía');
            return;
        }
        
        if (confirm('¿Estás seguro de que quieres limpiar toda la lista de reproducción?')) {
            this.playlist = [];
            this.currentSongIndex = 0;
            this.pause();
            this.resetPlayer();
            this.renderPlaylist();
            this.savePlaylist();
            this.showToast('Lista de reproducción limpiada');
        }
    }
    
    updatePlayButton() {
        const icon = this.playBtn.querySelector('i');
        if (this.isPlaying) {
            icon.className = 'fas fa-pause';
        } else {
            icon.className = 'fas fa-play';
        }
    }

    updateNowPlaying() {
        const song = this.playlist[this.currentSongIndex];
        if (!song) return;

        this.songTitle.textContent = song.title || "Canción desconocida";
        this.artistName.textContent = song.artist || "Artista desconocido";

        if (song.cover) {
            let coverImg = this.albumArt.querySelector("img");
            if (!coverImg) {
                coverImg = document.createElement("img");
                coverImg.style.width = "100%";
                coverImg.style.height = "100%";
                coverImg.style.objectFit = "cover";
                coverImg.style.borderRadius = "12px";
                this.albumArt.appendChild(coverImg);
            }
            coverImg.src = song.cover;
            this.vinylRecord.style.opacity = "0";
        } else {
            this.vinylRecord.style.opacity = "0.9";
            this.vinylRecord.classList.add('playing');

            // 🎨 COLOR DEL VINILO POR TRACK
            const colors = [
                '#667eea', '#f093fb', '#4facfe', '#43e97b', '#f5576c', '#00f2fe', '#38f9d7'
            ];
            const color = colors[this.currentSongIndex % colors.length];

            this.vinylRecord.style.background = `
                radial-gradient(circle at center, ${color} 35%, #000 36%, #000 40%, ${color} 41%),
                repeating-radial-gradient(circle, #222 0px, #111 2px, #111 4px)
            `;

            const albumPlaceholder = this.albumArt.querySelector('.album-placeholder');
            if (albumPlaceholder) {
                albumPlaceholder.style.background = `linear-gradient(135deg, ${color}, ${color}80)`;
            }
        }
    }   
    
    highlightCurrentSong() {
        const items = this.playlistContainer.querySelectorAll('.playlist-item');
        items.forEach((item, index) => {
            item.classList.toggle('active', index === this.currentSongIndex);
        });
        
        // Scroll to current song
        const currentItem = this.playlistContainer.querySelector('.playlist-item.active');
        if (currentItem) {
            currentItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }
    
    resetPlayer() {
        this.songTitle.textContent = 'Selecciona una canción';
        this.artistName.textContent = 'Artista desconocido';
        this.currentTimeEl.textContent = '0:00';
        this.totalTimeEl.textContent = '0:00';
        this.progressSlider.value = 0;
        this.progressTrack.style.width = '0%';
        
        const albumPlaceholder = this.albumArt.querySelector('.album-placeholder');
        if (albumPlaceholder) {
            albumPlaceholder.style.background = 'linear-gradient(135deg, var(--surface-light), var(--surface))';
            albumPlaceholder.innerHTML = '<i class="fas fa-compact-disc"></i>';
        }
    }
    
    formatTime(seconds) {
        if (isNaN(seconds) || seconds === 0) return '0:00';
        
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        const icon = this.themeToggle.querySelector('i');
        icon.className = newTheme === 'light' ? 'fas fa-sun' : 'fas fa-moon';
        
        //this.showToast(`Tema \${newTheme === 'light' ? 'claro' : 'oscuro'} activado`);---
    }
    
    loadSavedTheme() {
        const savedTheme = localStorage.getItem('theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        const icon = this.themeToggle.querySelector('i');
        icon.className = savedTheme === 'light' ? 'fas fa-sun' : 'fas fa-moon';
    }
    
    togglePlaylist() {
        this.playlistSection.classList.toggle('hidden');
        
        const icon = this.menuToggle.querySelector('i');
        if (this.playlistSection.classList.contains('hidden')) {
            icon.className = 'fas fa-bars';
        } else {
            icon.className = 'fas fa-times';
        }
    }
    
    handleKeyboard(event) {
        // Don't handle keyboard events when user is typing in inputs
        if (event.target.tagName === 'INPUT') return;
        
        switch(event.code) {
            case 'Space':
                event.preventDefault();
                this.togglePlay();
                break;
            case 'ArrowLeft':
                event.preventDefault();
                this.playPrevious();
                break;
            case 'ArrowRight':
                event.preventDefault();
                this.playNext();
                break;
            case 'ArrowUp':
                event.preventDefault();
                this.currentVolume = Math.min(1, this.currentVolume + 0.1);
                this.updateVolumeDisplay();
                break;
            case 'ArrowDown':
                event.preventDefault();
                this.currentVolume = Math.max(0, this.currentVolume - 0.1);
                this.updateVolumeDisplay();
                break;
            case 'KeyM':
                event.preventDefault();
                this.toggleMute();
                break;
            case 'KeyS':
                event.preventDefault();
                this.toggleShuffle();
                break;
            case 'KeyR':
                event.preventDefault();
                this.toggleRepeat();
                break;
            case 'KeyL':
                event.preventDefault();
                this.togglePlaylist();
                break;
        }
    }
    
    showToast(message) {
        const toast = document.getElementById('toast');
        const toastMessage = toast.querySelector('.toast-message');
        
        toastMessage.textContent = message;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
    
    savePlaylist() {
        // Save only non-Blob URLs (actual file uploads won't persist across sessions)
        const playlistToSave = this.playlist.filter(song => !song.url.startsWith('blob:'));
        localStorage.setItem('playlist', JSON.stringify(playlistToSave));
    }
    
    loadSavedPlaylist() {
        const savedPlaylist = localStorage.getItem('playlist');
        if (savedPlaylist) {
            try {
                this.playlist = JSON.parse(savedPlaylist);
                this.renderPlaylist();
            } catch (error) {
                console.error('Error loading playlist:', error);
                this.playlist = [];
            }
        }
    }
    
    // Public methods for external control
    getPlaylist() {
        return [...this.playlist];
    }
    
    getCurrentSong() {
        return this.playlist[this.currentSongIndex] || null;
    }
    
    setVolume(volume) {
        this.currentVolume = Math.max(0, Math.min(1, volume));
        this.updateVolumeDisplay();
    }
    
    seek(percentage) {
        this.seekTo(percentage);
    }
}

// Initialize the music player when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const musicPlayer = new MusicPlayer();
    
    // Make player globally accessible for debugging
    window.musicPlayer = musicPlayer;
    
    // Handle visibility change to pause when tab is hidden
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && musicPlayer.isPlaying) {
            musicPlayer.wasPlayingBeforeHidden = true;
            // Optional: pause when tab becomes hidden
            // musicPlayer.pause();
        } else if (!document.hidden && musicPlayer.wasPlayingBeforeHidden) {
            musicPlayer.wasPlayingBeforeHidden = false;
            // Optional: resume when tab becomes visible
            // musicPlayer.play();
        }
    });
    
    // Handle page unload to save state
    window.addEventListener('beforeunload', () => {
        musicPlayer.savePlaylist();
    });
    
    // Service Worker registration for offline support (optional)

    if ('serviceWorker' in navigator && location.protocol !== 'file:') {

        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log("SW activo"))
            .catch(err => console.log("SW error", err));
    }
});


// Drag and drop functionality
document.addEventListener('DOMContentLoaded', () => {
    /*
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/music-metadata-browser/dist/music-metadata-browser.min.js';
    script.onload = () => {
        console.log('music-metadata cargado');
        // Inicializa tu aplicación aquí si es necesario
    };
    script.onerror = () => {
        console.error('No se pudo cargar music-metadata. Intentando recargar...');
        setTimeout(() => {
            document.body.appendChild(script);
        }, 2000);
    };
    document.body.appendChild(script);
    */

    const musicPlayer = window.musicPlayer;
    const dropZone = document.body;
    if (!musicPlayer) return;

    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
        }, false);
    });

    // Highlight drop area
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.add('dragging');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.remove('dragging');
        }, false);
    });

    dropZone.addEventListener('drop', async (e) => {

        e.preventDefault();
        e.stopPropagation();

        const files = Array.from(e.dataTransfer.files)
            .filter(file => file.type.startsWith('audio/'));

        if (files.length === 0) {
            musicPlayer.showToast("No se detectaron archivos de audio");
            return;
        }

        for (const file of files) {
            await musicPlayer.addSongToPlaylist(file);
        }

        musicPlayer.renderPlaylist();
        musicPlayer.savePlaylist();
        musicPlayer.showToast(`${files.length} canción(es) agregada(s)`);

    });
});