<template>
  <section class="not-found">
    <div class="not-found-card">
      <span class="code">404</span>
      <h1>{{ t('notFound.title') }}</h1>
      <p>{{ t('notFound.description') }}</p>
      <router-link :to="{ name: 'MainDashboard' }" class="home-link">
        {{ t('notFound.backHome') }}
      </router-link>
    </div>
  </section>
</template>

<script setup>
import { useLanguage } from '@/composables/useLanguage'

const { t } = useLanguage()
</script>

<style scoped>
.not-found {
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background: linear-gradient(180deg, #111827 0%, #0b2d26 100%);
}

.not-found-card {
  max-width: 480px;
  text-align: center;
  padding: 3rem 2rem;
  background: rgba(31, 41, 55, 0.8);
  border: 1px solid rgba(16, 185, 129, 0.3);
  border-radius: 20px;
  color: #e5e7eb;
}

.code {
  display: inline-block;
  font-size: 3.5rem;
  font-weight: 800;
  color: #34d399;
  line-height: 1;
  margin-bottom: 1rem;
}

h1 {
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0 0 0.75rem;
  color: #ffffff;
}

p {
  color: #d1d5db;
  margin: 0 0 2rem;
}

.home-link {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  background: #10b981;
  color: #ffffff;
  border-radius: 10px;
  font-weight: 600;
}

.home-link:hover {
  background: #059669;
  color: #ffffff;
}
</style>
