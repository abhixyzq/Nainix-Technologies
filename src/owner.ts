// Only add verified public links here. Leave empty to hide the relevant CTA.
import type { Rate } from './scope.ts'
export const owner = {
  name: 'Abhishek Kumar',
  education:
    'I’m studying computer science with a focus on AI and machine learning at Nalanda College of Engineering, Chandi.',
  email: '',
  phone: '',
  calendar: '',
  origin: '',
  inbox: false,
  days: 30,
  links: {
    vishuddham: 'https://www.vishuddham.com',
    lazypu: 'https://lazyupdate.tech',
    rain: 'https://asspp.vercel.app',
    dynamiccampus: 'https://dynamiccampus.in',
    nainixmarketplace: 'https://nainix.vercel.app',
  } as Record<string, string>,
  pricing: {} as Record<string, Rate>,
  windows: {} as Record<string, string>,
}
