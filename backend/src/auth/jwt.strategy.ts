import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      // এটি রিকোয়েস্টের হেডার থেকে 'Authorization: Bearer <token>' ফরম্যাটে টোকেনটি খুঁজে নেবে
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'YOUR_SECRET_KEY', // খেয়াল রাখবেন: এটি যেন আপনার AuthModule এ দেওয়া সিক্রেট কি-এর সাথে হুবহু মিলে
    });
  }

  // টোকেনটি ভ্যালিড হলে এই মেথডটি কল হবে এবং ইউজারের তথ্য রিটার্ন করবে
  async validate(payload: any) {
    return { userId: payload.sub, email: payload.email, role: payload.role };
  }
}