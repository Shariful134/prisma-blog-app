import { useAuthQuery } from 'better-auth/client';
import { UserRole } from '../middleware/authMiddleware';
import { prisma } from '../lib/prisma';

async function seedAdmin() {
  try {
    const adminData = {
      name: 'Admin-3 Name',
      email: 'admin3@gmail.com',
      role: UserRole.ADMIN,
      password: 'Admin123',
    };

    const existingUser = await prisma.user.findUnique({
      where: {
        email: adminData.email,
      },
    });

    if (existingUser) {
      throw new Error('User already exists!!');
    }

    const singUpAdmin = await fetch(
      'http://localhost:3000/api/auth/sign-up/email',

      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:4000',
        },

        body: JSON.stringify(adminData),
      },
    );

    if (singUpAdmin.ok) {
      await prisma.user.update({
        where: {
          email: adminData.email,
        },
        data: {
          emailVerified: true,
        },
      });
    }
  } catch (error) {
    console.error(error);
  }
}

seedAdmin();
