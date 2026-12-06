import { ROLES } from '../../common/constants/roles.constant';

interface CurrentUserData {
  _id: string;
  name: string;
  email: string;
}

export interface IPrincipal {
  user: CurrentUserData;
  role: ROLES;
}
