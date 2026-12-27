import { analytics } from './vendors/metricly.js';
import { db } from './db.js';

analytics.start({ site: 'shop' });

export async function signUp(form) {
  const user = await db.users.insert({ email: form.email, name: form.name, birthday: form.birthday });
  analytics.track('signed_up', { userId: user.id, email: form.email });
  return user;
}
