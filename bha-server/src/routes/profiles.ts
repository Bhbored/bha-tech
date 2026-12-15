import { Router } from 'express'
import { isCofounder, isCofounderOrEmployee } from '../domain/roles'
import { AppError } from '../domain/errors'
import { getAllProfiles, updateProfile, getCurrentProfile, getProfileById } from '../services/profile'
import { currentUser, jsonBody, routeId } from './request'

const router = Router()

router.get('/profiles', async (_req, res) => {
  const user = currentUser(res)

  if (!isCofounderOrEmployee(user.role)) {
    throw new AppError('Not authorized.', 403)
  }

  const profiles = await getAllProfiles()
  return res.json(profiles)
})

router.put('/profiles', async (req, res) => {
  const user = currentUser(res)

  const body = jsonBody(req)
  const updated = await updateProfile(
    user.id,
    {
      fullName: body.fullName ?? body.full_name,
      avatarUrl: body.avatarUrl ?? body.avatar_url,
    },
    user.id,
    isCofounder(user.role),
  )
  return res.json(updated)
})

router.get('/profiles/me', async (_req, res) => {
  const user = currentUser(res)
  const profile = await getCurrentProfile(user.id)
  return res.json(profile)
})

router.get('/profiles/:id', async (req, res) => {
  const user = currentUser(res)
  const id = routeId(req, 'id')
  const profile = await getProfileById(id, user.id, isCofounderOrEmployee(user.role))
  if (!profile) throw new AppError('Profile not found.', 404)
  return res.json(profile)
})

export default router
