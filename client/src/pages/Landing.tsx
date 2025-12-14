import { Link } from "wouter";
import { Play, Tv, Heart, Clock, Shield, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Navbar } from "@/components/Navbar";

const features = [
  {
    icon: Tv,
    title: "HD качество",
    description: "Смотрите любимые аниме в высоком качестве без рекламы",
  },
  {
    icon: Clock,
    title: "Новые серии",
    description: "Свежие эпизоды появляются сразу после выхода в Японии",
  },
  {
    icon: Heart,
    title: "Избранное",
    description: "Сохраняйте аниме в избранное и следите за обновлениями",
  },
  {
    icon: Shield,
    title: "Безопасно",
    description: "Никакой рекламы и вредоносного контента",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main>
        <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-background" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
          
          <div className="absolute -left-40 -top-40 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />

          <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/30">
                <Play className="h-10 w-10 text-primary-foreground" fill="currentColor" />
              </div>
            </div>

            <h1 className="text-4xl font-bold leading-tight md:text-6xl lg:text-7xl">
              Смотрите{" "}
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                аниме
              </span>
              <br />
              онлайн бесплатно
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl">
              Тысячи аниме-сериалов и фильмов в HD качестве. Новые серии каждый день.
              Сохраняйте прогресс просмотра и создавайте свой список.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a href="/api/login">
                <Button size="lg" className="gap-2 rounded-full px-8 shadow-lg shadow-primary/30" data-testid="button-landing-login">
                  <Sparkles className="h-5 w-5" />
                  Начать смотреть
                </Button>
              </a>
              <Link href="/browse">
                <Button size="lg" variant="outline" className="gap-2 rounded-full px-8" data-testid="button-landing-browse">
                  Каталог аниме
                </Button>
              </Link>
            </div>

            <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-muted-foreground">
              <div className="text-center">
                <p className="text-3xl font-bold text-foreground">10000+</p>
                <p className="text-sm">Аниме</p>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="text-center">
                <p className="text-3xl font-bold text-foreground">HD</p>
                <p className="text-sm">Качество</p>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="text-center">
                <p className="text-3xl font-bold text-foreground">0</p>
                <p className="text-sm">Рекламы</p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4">
            <h2 className="mb-12 text-center text-3xl font-bold">Почему AniStream?</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature, i) => (
                <Card key={i} className="border-border/50 bg-card/50">
                  <CardContent className="pt-6">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="mb-2 font-semibold">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t py-12">
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
              <div>
                <h3 className="text-xl font-semibold">Готовы начать?</h3>
                <p className="text-muted-foreground">
                  Создайте аккаунт и начните смотреть прямо сейчас
                </p>
              </div>
              <a href="/api/login">
                <Button size="lg" className="rounded-full" data-testid="button-cta-register">
                  Зарегистрироваться
                </Button>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
                <Play className="h-4 w-4 text-primary-foreground" fill="currentColor" />
              </div>
              <span className="font-bold">AniStream</span>
            </div>
            <p className="text-sm text-muted-foreground">
              2024 AniStream. Все права защищены.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
