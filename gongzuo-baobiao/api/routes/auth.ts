import { Router, type Request, type Response } from 'express'

const router = Router()

interface User {
  id: number
  username: string
  realName: string
  email: string
  phone: string
  employeeId: string
  avatar?: string
  departmentId: number
  roleId: number
  position: string
  status: 'active' | 'inactive'
  initialPassword: string
  password: string
  createdAt: string
}

let users: User[] = [
  {
    id: 1,
    username: 'admin',
    realName: '管理员',
    email: 'admin@gongou.com',
    phone: '13800138000',
    employeeId: 'EMP0001',
    avatar: '',
    departmentId: 1,
    roleId: 1,
    position: '系统管理员',
    status: 'active',
    initialPassword: 'Admin@123',
    password: 'Admin@123',
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: 2,
    username: 'manager',
    realName: '李经理',
    email: 'manager@gongou.com',
    phone: '13800138001',
    employeeId: 'EMP0002',
    avatar: '',
    departmentId: 2,
    roleId: 2,
    position: '技术部经理',
    status: 'active',
    initialPassword: 'Manager@123',
    password: 'Manager@123',
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: 3,
    username: 'zhangsan',
    realName: '张三',
    email: 'zhangsan@gongou.com',
    phone: '13800138002',
    employeeId: 'EMP0003',
    avatar: '',
    departmentId: 4,
    roleId: 3,
    position: '前端开发工程师',
    status: 'active',
    initialPassword: 'Zhangsan@123',
    password: 'Zhangsan@123',
    createdAt: '2024-01-01 00:00:00',
  },
]

let nextId = 4

const generatePassword = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  let password = ''
  for (let i = 0; i < 8; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password + 'A1!'
}

const checkDuplicate = (username: string, employeeId: string, excludeId?: number): { hasDuplicate: boolean; message: string } => {
  const existingUser = users.find(
    (u) =>
      (u.username === username || u.employeeId === employeeId) &&
      (!excludeId || u.id !== excludeId)
  )

  if (existingUser) {
    if (existingUser.username === username) {
      return { hasDuplicate: true, message: `用户名 "${username}" 已存在` }
    }
    if (existingUser.employeeId === employeeId) {
      return { hasDuplicate: true, message: `工号 "${employeeId}" 已存在` }
    }
  }
  return { hasDuplicate: false, message: '' }
}

const formatDate = (date: Date): string => {
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

router.post('/check-duplicate', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, employeeId, userId } = req.body
    const result = checkDuplicate(username, employeeId, userId)
    res.json({
      success: true,
      hasDuplicate: result.hasDuplicate,
      message: result.message,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '检查重复失败',
    })
  }
})

router.post('/users', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, realName, email, phone, employeeId, departmentId, roleId, position } = req.body

    if (!username || !realName || !employeeId || !departmentId || !roleId) {
      res.status(400).json({
        success: false,
        error: '用户名、姓名、工号、部门、角色为必填项',
      })
      return
    }

    const duplicateCheck = checkDuplicate(username, employeeId)
    if (duplicateCheck.hasDuplicate) {
      res.status(400).json({
        success: false,
        error: duplicateCheck.message,
      })
      return
    }

    const initialPassword = generatePassword()
    const newUser: User = {
      id: nextId++,
      username,
      realName,
      email: email || '',
      phone: phone || '',
      employeeId,
      avatar: '',
      departmentId: Number(departmentId),
      roleId: Number(roleId),
      position: position || '',
      status: 'active',
      initialPassword,
      password: initialPassword,
      createdAt: formatDate(new Date()),
    }

    users.push(newUser)

    res.json({
      success: true,
      data: newUser,
      message: '账号创建成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '创建账号失败',
    })
  }
})

router.post('/users/batch', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userList } = req.body

    if (!Array.isArray(userList) || userList.length === 0) {
      res.status(400).json({
        success: false,
        error: '用户列表不能为空',
      })
      return
    }

    const successUsers: User[] = []
    const failedUsers: { user: unknown; reason: string }[] = []
    const seenUsernames = new Set<string>()
    const seenEmployeeIds = new Set<string>()

    for (const userData of userList) {
      const { username, realName, email, phone, employeeId, departmentId, roleId, position } = userData as {
        username: string
        realName: string
        email?: string
        phone?: string
        employeeId: string
        departmentId: number
        roleId: number
        position?: string
      }

      if (!username || !realName || !employeeId || !departmentId || !roleId) {
        failedUsers.push({ user: userData, reason: '缺少必填字段（用户名、姓名、工号、部门、角色）' })
        continue
      }

      if (seenUsernames.has(username)) {
        failedUsers.push({ user: userData, reason: `导入列表中存在重复用户名 "${username}"` })
        continue
      }
      if (seenEmployeeIds.has(employeeId)) {
        failedUsers.push({ user: userData, reason: `导入列表中存在重复工号 "${employeeId}"` })
        continue
      }

      const duplicateCheck = checkDuplicate(username, employeeId)
      if (duplicateCheck.hasDuplicate) {
        failedUsers.push({ user: userData, reason: duplicateCheck.message })
        continue
      }

      seenUsernames.add(username)
      seenEmployeeIds.add(employeeId)

      const initialPassword = generatePassword()
      const newUser: User = {
        id: nextId++,
        username,
        realName,
        email: email || '',
        phone: phone || '',
        employeeId,
        avatar: '',
        departmentId: Number(departmentId),
        roleId: Number(roleId),
        position: position || '',
        status: 'active',
        initialPassword,
        password: initialPassword,
        createdAt: formatDate(new Date()),
      }

      users.push(newUser)
      successUsers.push(newUser)
    }

    res.json({
      success: true,
      data: {
        successCount: successUsers.length,
        failedCount: failedUsers.length,
        successUsers,
        failedUsers,
      },
      message: `批量导入完成：成功 ${successUsers.length} 条，失败 ${failedUsers.length} 条`,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '批量导入失败',
    })
  }
})

router.get('/users', async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, status, departmentId, roleId } = req.query

    let filteredUsers = [...users]

    if (search) {
      const searchStr = String(search).toLowerCase()
      filteredUsers = filteredUsers.filter(
        (u) =>
          u.realName.toLowerCase().includes(searchStr) ||
          u.username.toLowerCase().includes(searchStr) ||
          u.employeeId.toLowerCase().includes(searchStr) ||
          u.email.toLowerCase().includes(searchStr)
      )
    }

    if (status && status !== 'all') {
      filteredUsers = filteredUsers.filter((u) => u.status === status)
    }

    if (departmentId && departmentId !== 'all') {
      filteredUsers = filteredUsers.filter((u) => u.departmentId === Number(departmentId))
    }

    if (roleId && roleId !== 'all') {
      filteredUsers = filteredUsers.filter((u) => u.roleId === Number(roleId))
    }

    res.json({
      success: true,
      data: filteredUsers,
      total: filteredUsers.length,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取用户列表失败',
    })
  }
})

router.get('/users/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = Number(req.params.id)
    const user = users.find((u) => u.id === userId)

    if (!user) {
      res.status(404).json({
        success: false,
        error: '用户不存在',
      })
      return
    }

    res.json({
      success: true,
      data: user,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取用户信息失败',
    })
  }
})

router.put('/users/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = Number(req.params.id)
    const userIndex = users.findIndex((u) => u.id === userId)

    if (userIndex === -1) {
      res.status(404).json({
        success: false,
        error: '用户不存在',
      })
      return
    }

    const { username, realName, email, phone, employeeId, departmentId, roleId, position, status, avatar } = req.body

    const duplicateCheck = checkDuplicate(username, employeeId, userId)
    if (duplicateCheck.hasDuplicate) {
      res.status(400).json({
        success: false,
        error: duplicateCheck.message,
      })
      return
    }

    users[userIndex] = {
      ...users[userIndex],
      username: username || users[userIndex].username,
      realName: realName || users[userIndex].realName,
      email: email !== undefined ? email : users[userIndex].email,
      phone: phone !== undefined ? phone : users[userIndex].phone,
      employeeId: employeeId || users[userIndex].employeeId,
      departmentId: departmentId !== undefined ? Number(departmentId) : users[userIndex].departmentId,
      roleId: roleId !== undefined ? Number(roleId) : users[userIndex].roleId,
      position: position !== undefined ? position : users[userIndex].position,
      status: status || users[userIndex].status,
      avatar: avatar !== undefined ? avatar : users[userIndex].avatar,
    }

    res.json({
      success: true,
      data: users[userIndex],
      message: '更新成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新用户失败',
    })
  }
})

router.delete('/users/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = Number(req.params.id)
    const userIndex = users.findIndex((u) => u.id === userId)

    if (userIndex === -1) {
      res.status(404).json({
        success: false,
        error: '用户不存在',
      })
      return
    }

    users.splice(userIndex, 1)

    res.json({
      success: true,
      message: '删除成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '删除用户失败',
    })
  }
})

router.post('/register', async (req: Request, res: Response): Promise<void> => {
  const { username, password, email } = req.body
  res.json({
    success: true,
    message: '注册成功',
    data: { username, email },
  })
})

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body
  res.json({
    success: true,
    message: '登录成功',
    data: {
      token: 'mock-jwt-token',
      user: { id: 1, username, role: 'admin' },
    },
  })
})

router.post('/logout', async (req: Request, res: Response): Promise<void> => {
  res.json({
    success: true,
    message: '退出成功',
  })
})

router.put('/profile', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, realName, email, phone, avatar } = req.body

    if (!userId) {
      res.status(400).json({
        success: false,
        error: '用户ID不能为空',
      })
      return
    }

    const userIndex = users.findIndex((u) => u.id === Number(userId))
    if (userIndex === -1) {
      res.status(404).json({
        success: false,
        error: '用户不存在',
      })
      return
    }

    users[userIndex] = {
      ...users[userIndex],
      realName: realName !== undefined ? realName : users[userIndex].realName,
      email: email !== undefined ? email : users[userIndex].email,
      phone: phone !== undefined ? phone : users[userIndex].phone,
      avatar: avatar !== undefined ? avatar : users[userIndex].avatar,
    }

    res.json({
      success: true,
      data: users[userIndex],
      message: '个人信息更新成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新个人信息失败',
    })
  }
})

router.post('/change-password', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, oldPassword, newPassword, confirmPassword } = req.body

    if (!userId || !oldPassword || !newPassword || !confirmPassword) {
      res.status(400).json({
        success: false,
        error: '请填写完整的密码信息',
      })
      return
    }

    if (newPassword !== confirmPassword) {
      res.status(400).json({
        success: false,
        error: '两次输入的新密码不一致',
      })
      return
    }

    if (newPassword.length < 8) {
      res.status(400).json({
        success: false,
        error: '新密码长度不能少于8位',
      })
      return
    }

    const userIndex = users.findIndex((u) => u.id === Number(userId))
    if (userIndex === -1) {
      res.status(404).json({
        success: false,
        error: '用户不存在',
      })
      return
    }

    if (users[userIndex].password !== oldPassword) {
      res.status(400).json({
        success: false,
        error: '原密码错误',
      })
      return
    }

    if (oldPassword === newPassword) {
      res.status(400).json({
        success: false,
        error: '新密码不能与原密码相同',
      })
      return
    }

    users[userIndex].password = newPassword

    res.json({
      success: true,
      message: '密码修改成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '密码修改失败',
    })
  }
})

router.post('/avatar', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, avatar } = req.body

    if (!userId || !avatar) {
      res.status(400).json({
        success: false,
        error: '用户ID和头像不能为空',
      })
      return
    }

    const userIndex = users.findIndex((u) => u.id === Number(userId))
    if (userIndex === -1) {
      res.status(404).json({
        success: false,
        error: '用户不存在',
      })
      return
    }

    users[userIndex].avatar = avatar

    res.json({
      success: true,
      data: { avatar },
      message: '头像上传成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '头像上传失败',
    })
  }
})

router.post('/users/:id/reset-password', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = Number(req.params.id)
    const userIndex = users.findIndex((u) => u.id === userId)

    if (userIndex === -1) {
      res.status(404).json({
        success: false,
        error: '用户不存在',
      })
      return
    }

    const newPassword = generatePassword()
    users[userIndex].password = newPassword
    users[userIndex].initialPassword = newPassword

    res.json({
      success: true,
      data: {
        newPassword,
      },
      message: '密码重置成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '密码重置失败',
    })
  }
})

router.post('/users/:id/toggle-status', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = Number(req.params.id)
    const { status } = req.body

    const userIndex = users.findIndex((u) => u.id === userId)
    if (userIndex === -1) {
      res.status(404).json({
        success: false,
        error: '用户不存在',
      })
      return
    }

    if (status !== 'active' && status !== 'inactive') {
      res.status(400).json({
        success: false,
        error: '无效的状态值',
      })
      return
    }

    users[userIndex].status = status

    res.json({
      success: true,
      data: {
        status,
      },
      message: status === 'active' ? '账号已启用' : '账号已禁用',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '状态切换失败',
    })
  }
})

router.put('/users/:id/admin', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = Number(req.params.id)
    const userIndex = users.findIndex((u) => u.id === userId)

    if (userIndex === -1) {
      res.status(404).json({
        success: false,
        error: '用户不存在',
      })
      return
    }

    const { username, realName, email, phone, employeeId, departmentId, roleId, position, status } = req.body

    const duplicateCheck = checkDuplicate(username || '', employeeId || '', userId)
    if (duplicateCheck.hasDuplicate) {
      res.status(400).json({
        success: false,
        error: duplicateCheck.message,
      })
      return
    }

    users[userIndex] = {
      ...users[userIndex],
      username: username !== undefined ? username : users[userIndex].username,
      realName: realName !== undefined ? realName : users[userIndex].realName,
      email: email !== undefined ? email : users[userIndex].email,
      phone: phone !== undefined ? phone : users[userIndex].phone,
      employeeId: employeeId !== undefined ? employeeId : users[userIndex].employeeId,
      departmentId: departmentId !== undefined ? Number(departmentId) : users[userIndex].departmentId,
      roleId: roleId !== undefined ? Number(roleId) : users[userIndex].roleId,
      position: position !== undefined ? position : users[userIndex].position,
      status: status !== undefined ? status : users[userIndex].status,
    }

    res.json({
      success: true,
      data: users[userIndex],
      message: '账号信息更新成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新账号信息失败',
    })
  }
})

export default router
