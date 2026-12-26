// Convierte en admin a un usuario ya registrado.
// Uso: npm run make-admin -- alguien@ejemplo.com

// 1. Imports
import {updateUserRoleByEmail} from'../repositories/user.repository';
import {ROLES} from '../config/roles';
import {pool} from '../config/database';

// 2. Funcion async
const main=async()=>{
    const email=process.argv[2];
    if (!email){
        console.log('Uso: npm run make-admin -- alguien@ejemplo.com');
        return;
    }
    const update=await updateUserRoleByEmail(email,ROLES.admin);
    if (!update){
        console.log(`No existe ningún usuario con el email ${email}`);
    } else {
        console.log(`${update.user_name} ahora es admin`);
    }
    await pool.end();
};

// 3. Llamar a la funcion
main();
