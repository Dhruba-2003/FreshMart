import { Newsletter } from '../models/index.js'

export async function subscribeNewsletter(req, res, next) {
  try {
    const { email } = req.body

    if (!email || !email.includes('@')) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      })
    }

    const cleanEmail = email.toLowerCase().trim()

    const [subscriber, created] = await Newsletter.findOrCreate({
      where: { email: cleanEmail },
    })

    return res.status(200).json({
      success: true,
      message: created
        ? 'Thank you for subscribing to FreshMart offers!'
        : 'You are already subscribed to FreshMart updates.',
      email: subscriber.email,
    })
  } catch (error) {
    next(error)
  }
}
