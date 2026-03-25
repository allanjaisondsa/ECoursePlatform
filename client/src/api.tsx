import axios from 'axios'

const api = axios.create({
  baseURL: '/vinutha'
})

export default api