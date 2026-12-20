'use client';
import 'animate.css';
import Image from 'next/image';
import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import Container from '../shared/Container';

const slides = [
  {
    title: 'Fresh Organic Food',
    subtitle: 'Delivered to Your Door',
    description:
      'Discover farm-fresh vegetables, fruits, and organic products grown with love and delivered straight from nature.',
    image: '/images/sections/banner-01.jpg',
  },
  {
    title: 'Farm-to-Table Goodness',
    subtitle: 'Natural & Healthy',
    description: 'Eat clean, live green! Our products are sourced directly from local farms.',
    image: '/images/sections/banner-02.jpg',
  },
];

export default function Banner() {
  return (
    <section className="relative w-full">
      <Swiper
        modules={[Autoplay, Pagination]}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        loop
        pagination={{
          clickable: true,
        }}
        className="w-full"
      >
        {slides.map((slide, idx) => (
          <SwiperSlide key={idx}>
            <Container className="relative w-full">
              <div className="absolute inset-0 overflow-hidden">
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#faf8f4]/85 via-[#faf8f4]/40 to-transparent md:from-[#faf8f4]/55 md:via-transparent" />
              </div>

              <div className="relative z-10 mx-auto h-screen flex flex-col items-center justify-center gap-6 px-6 py-16 md:flex-row md:gap-12 md:py-24">
                <div className="max-w-xl">
                  <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#81b03f]">
                    100% Natural &amp; Fresh
                  </p>

                  <h1 className="mb-6 animate__animated animate__fadeInUp animate__delay-0.5s text-3xl font-bold md:text-4xl lg:text-5xl">
                    {slide.title}
                    <span className="block text-[#81b03f] animate__animated animate__fadeInUp animate__delay-1s">
                      {slide.subtitle}
                    </span>
                  </h1>

                  <p className="mb-8 animate__animated animate__fadeInUp animate__delay-2s">
                    {slide.description}
                  </p>

                  <div className="flex flex-wrap gap-4">
                    <Link
                      href="/shop"
                      className="rounded-full hover:shadow-lg bg-[#81b03f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#6d9434]"
                    >
                      Shop Now
                    </Link>

                    <Link
                      href="/about"
                      className="rounded-full bg-gray-300 px-6 py-3 text-sm font-semibold transition hover:bg-[#81b03f] hover:text-white"
                    >
                      Learn More
                    </Link>
                  </div>
                </div>

                <div className="hidden md:block flex-1" />
              </div>
            </Container>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
