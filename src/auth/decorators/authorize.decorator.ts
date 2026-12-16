import { SetMetadata } from "@nestjs/common"
import { ROLES } from "../../common/constants/roles.constant"
export const ROLES_KEY = 'roles';
export const Authorize = (...roles: ROLES[]) => SetMetadata(ROLES_KEY, roles);