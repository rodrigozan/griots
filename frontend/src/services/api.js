import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:8000' });

export const api = {
  // Projects
  createProject: (data) => API.post('/projects', data).then(r => r.data),
  listProjects: () => API.get('/projects').then(r => r.data),
  getProject: (id) => API.get(`/projects/${id}`).then(r => r.data),

  // Characters
  generateCharacter: (data) => API.post('/characters/generate', data).then(r => r.data),
  listCharacters: (projectId) => API.get('/characters', { params: { project_id: projectId } }).then(r => r.data),
  getCharacter: (id) => API.get(`/characters/${id}`).then(r => r.data),
  chatWithCharacter: (data) => API.post('/characters/chat', data).then(r => r.data),

  // Worlds
  generateWorld: (data) => API.post('/worlds/generate', data).then(r => r.data),
  listWorlds: (projectId) => API.get('/worlds', { params: { project_id: projectId } }).then(r => r.data),
  getWorld: (id) => API.get(`/worlds/${id}`).then(r => r.data),

  // Magic
  generateMagic: (data) => API.post('/magic/generate', data).then(r => r.data),

  // Creative Spark
  getCreativeSpark: (data) => API.post('/creative-spark', data).then(r => r.data),

  // Plot
  generatePlot: (data) => API.post('/plot/generate', data).then(r => r.data),

  // Story Bible
  getStoryBible: (projectId) => API.get(`/story-bible/${projectId}`).then(r => r.data),
};
