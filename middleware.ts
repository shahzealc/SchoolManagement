// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyJWTEdge } from './lib/auth'
import { Role } from '@prisma/client'

const protectedRoutes = ['/dashboard', '/teacher', '/student']
const authRoutes = ['/login', '/register', '/verify-otp']
const teacherOnlyRoutes = ['/teacher']
const studentOnlyRoutes = ['/student']

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl
    const token = request.cookies.get('auth-token')?.value

    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))
    const isAuthRoute = authRoutes.some(route => pathname.startsWith(route))
    const isTeacherRoute = teacherOnlyRoutes.some(route => pathname.startsWith(route))
    const isStudentRoute = studentOnlyRoutes.some(route => pathname.startsWith(route))

    if (pathname === '/') {
        if (token) {
            try {
                const user = await verifyJWTEdge(token)
                const dashboardUrl = user.role === Role.TEACHER ? '/teacher/students' : '/student/profile'
                console.log('Root redirect to:', dashboardUrl)
                return NextResponse.redirect(new URL(dashboardUrl, request.url))
            } catch (error) {
                console.log('Invalid token at root, redirecting to login')
                return NextResponse.redirect(new URL('/login', request.url))
            }
        } else {
            console.log('No token at root, redirecting to login')
            return NextResponse.redirect(new URL('/login', request.url))
        }
    }

    if (isAuthRoute && token) {
        try {
            const user = await verifyJWTEdge(token)
            const dashboardUrl = user.role === Role.TEACHER ? '/teacher/students' : '/student/profile'
            console.log('Auth route with valid token, redirecting to:', dashboardUrl)
            return NextResponse.redirect(new URL(dashboardUrl, request.url))
        } catch (error) {
            console.log('Invalid token on auth route, allowing access')
        }
    }

    if (isProtectedRoute && !token) {
        console.log('Protected route without token, redirecting to login')
        const loginUrl = new URL('/login', request.url)
        loginUrl.searchParams.set('redirect', pathname)
        return NextResponse.redirect(loginUrl)
    }

    if (isProtectedRoute && token) {
        try {
            const user = await verifyJWTEdge(token)
            console.log('Protected route with valid token, user role:', user.role)

            if (pathname === '/dashboard') {
                const dashboardUrl = user.role === Role.TEACHER ? '/teacher/students' : '/student/profile'
                console.log('Dashboard redirect to:', dashboardUrl)
                return NextResponse.redirect(new URL(dashboardUrl, request.url))
            }

            if (isTeacherRoute && user.role !== Role.TEACHER) {
                console.log('Non-teacher accessing teacher route, redirecting to student profile')
                return NextResponse.redirect(new URL('/student/profile', request.url))
            }

            if (isStudentRoute && user.role !== Role.STUDENT) {
                console.log('Non-student accessing student route, redirecting to teacher dashboard')
                return NextResponse.redirect(new URL('/teacher/students', request.url))
            }

        } catch (error) {
            console.log('Invalid token on protected route, redirecting to login')
            const loginUrl = new URL('/login', request.url)
            loginUrl.searchParams.set('redirect', pathname)
            return NextResponse.redirect(loginUrl)
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
}