export type Person = { id: string; name: string; role: string; bio: string; kind: 'coach' | 'medical'; w: number; h: number }
export const PEOPLE: Person[] = [
  { id: 'sonal', kind: 'medical', name: 'Dr. Sonal Parihar', role: 'Obstetrician and gynaecologist', w: 415, h: 492, bio: 'More than 26 years in practice. Director of Sonaa Medihub Hospital, Jodhpur, TEDx speaker and creator of Ask Your Gynaecologist.' },
  { id: 'paramjeet', kind: 'medical', name: 'Dr. Paramjeet Singh', role: 'Physician and non-invasive cardiologist', w: 431, h: 494, bio: 'More than 12 years in practice, based in Vasundhara, Ghaziabad. Works on heart health, hypertension, diabetes, cholesterol and weight management.' },
  { id: 'amritpal', kind: 'coach', name: 'Amritpal Singh', role: 'Director of Coaching', w: 650, h: 954, bio: 'More than 15 years in the industry. He and Navjot design the first plan with your coaching team, around work, family and the food you already eat.' },
  { id: 'navjot', kind: 'coach', name: 'Navjot Singh', role: 'Founder', w: 1040, h: 1500, bio: 'He worked out training, food and consistency with no mentor and no gym background, and has been making fitness simple since 2018. Over 1 million people follow him on Instagram and 1.47 million on YouTube.' },
  { id: 'lovish', kind: 'coach', name: 'Lovish Malhotra', role: 'Senior Mentor', w: 596, h: 888, bio: 'Certified, with more than 2 years of hands-on coaching. He finds what is really holding a client up and builds a routine they can follow every day.' },
  { id: 'meena', kind: 'medical', name: 'Dr. Meena Arora', role: 'Clinical and rehabilitation psychologist', w: 708, h: 800, bio: 'RCI-certified, with more than 12 years in mental health and 11 years as an Indian Air Force officer. Works with CBT, counselling and resilience building.' },
  { id: 'harmanbir', kind: 'medical', name: 'Dr. Harmanbir Singh', role: 'Physiotherapist, orthopaedic rehabilitation', w: 462, h: 449, bio: 'More than 15 years of experience. Head and chief consultant at RM Physiocare, Ludhiana, treating joints, spine and sports injuries.' },
]
export const SITE = {
  phone: '+91 97807 08485', tel: '+919780708485', email: 'navjot.mindwithmuscle@gmail.com', hours: 'Monday to Saturday, 10 AM to 7 PM',
  instagram: 'https://www.instagram.com/mindwithmuscle_/', youtube: 'https://www.youtube.com/@MINDWITHMUSCLE', facebook: 'https://www.facebook.com/mindwithmuscle/',
}
