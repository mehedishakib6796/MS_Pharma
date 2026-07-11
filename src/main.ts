import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common'; // এটি যোগ করুন

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // গ্লোবাল ভ্যালিডেশন পাইপ চালু করা
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // DTO এর বাইরের অতিরিক্ত ফিল্ড ফিল্টার করে দেবে
    transform: true, // অটোমেটিক টাইপ কাস্টিং করবে
  }));

  // CORS এনাবল করা (আপনার আগের কোড অনুযায়ী)
<<<<<<< HEAD
  app.enableCors({
    origin: 'https://your-new-vercel-app.vercel.app', // এখানে আপনার Vercel লিঙ্কটি দিন
=======
 app.enableCors({
    origin: 'https://ms-pharma-frontend.vercel.app', // আপাতত সব ডোমেইন এলাউ করুন, পরে এখানে নির্দিষ্ট করে আপনার ভেরসেল লিঙ্ক দিতে পারেন
>>>>>>> 313f6d38ffcec39047b9b26f2d0edb72c679fa31
    methods: 'GET,POST,PUT,DELETE,PATCH',
    credentials: true,
  });

  await app.listen(5000);
}
bootstrap();
