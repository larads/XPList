// This file is required for Expo/React Native SQLite migrations - https://orm.drizzle.team/quick-sqlite/expo

import journal from './meta/_journal.json';
import m0000 from './0000_certain_sharon_ventura.sql';
import m0001 from './0001_add_avatar_uri.sql';

export default {
  journal,
  migrations: {
    m0000,
    m0001,
  },
};