export default function access(initialState: {
  currentUser?: RuoYi.SysUserVo;
  permissions?: string[];
  roles?: string[];
} | undefined) {
  const { permissions, roles } = initialState ?? {};
  const permSet = new Set(permissions || []);
  const roleSet = new Set(roles || []);
  return {
    canAdmin: roleSet.has('admin'),
    hasPermission: (perm: string) => permSet.has('*:*:*') || permSet.has(perm),
    hasRole: (role: string) => roleSet.has('admin') || roleSet.has(role),
  };
}
