import { listPublishedAlbums } from '../../../services/albums'
import { success } from '../../../utils/api'

export default defineEventHandler(async event => success(await listPublishedAlbums(event)))
