<template>
  <div class="chart-container">
    <h3>{{ t('donasiChart.title') }}</h3>
    <canvas ref="chartCanvas" role="img" :aria-label="t('donasiChart.canvasAriaLabel')"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useLanguage } from '@/composables/useLanguage'
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  Filler,
)

const props = defineProps({
  data: {
    type: Array,
    required: true,
  },
})

const { t, currentLanguage } = useLanguage()
const chartCanvas = ref(null)
let chartInstance = null

const monthLabelsByLang = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
  ms: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun'],
  th: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.'],
}

const getMonthLabels = () => monthLabelsByLang[currentLanguage.value] || monthLabelsByLang.en

const createChart = () => {
  if (!chartCanvas.value) return

  const ctx = chartCanvas.value.getContext('2d')

  if (chartInstance) {
    chartInstance.destroy()
  }

  chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: getMonthLabels(),
      datasets: [
        {
          label: t('donasiChart.datasetLabel'),
          data: [...props.data],
          borderColor: '#34d399',
          backgroundColor: 'rgba(16, 185, 129, 0.15)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#10b981',
          pointBorderColor: '#111827',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
          pointHoverBackgroundColor: '#6ee7b7',
          pointHoverBorderWidth: 3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      aspectRatio: 2.5,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: 'rgba(17, 24, 39, 0.95)',
          padding: 12,
          borderColor: '#10b981',
          borderWidth: 1,
          titleColor: '#fff',
          bodyColor: '#d1fae5',
          displayColors: false,
          callbacks: {
            label(context) {
              return `${context.parsed.y} kg`
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(209, 250, 229, 0.1)',
            drawBorder: false,
          },
          ticks: {
            color: '#d1fae5',
            font: {
              size: 12,
            },
            callback(value) {
              return `${value} kg`
            },
          },
        },
        x: {
          grid: {
            display: false,
            drawBorder: false,
          },
          ticks: {
            color: '#d1fae5',
            font: {
              size: 12,
            },
          },
        },
      },
      interaction: {
        intersect: false,
        mode: 'index',
      },
    },
  })
}

onMounted(() => {
  createChart()
})

watch(
  () => props.data,
  (newData) => {
    if (!chartInstance) {
      createChart()
      return
    }
    chartInstance.data.datasets[0].data = [...newData]
    chartInstance.update()
  },
  { deep: true },
)

watch(currentLanguage, () => {
  if (!chartInstance) return
  chartInstance.data.labels = getMonthLabels()
  chartInstance.data.datasets[0].label = t('donasiChart.datasetLabel')
  chartInstance.update()
})

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }
})
</script>

<style scoped>
.chart-container {
  background: rgba(31, 41, 55, 0.75);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(16, 185, 129, 0.25);
  border-radius: 16px;
  padding: 1.5rem;
  margin-top: 2rem;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
  transition:
    border-color 0.3s ease,
    box-shadow 0.3s ease;
}

.chart-container:hover {
  box-shadow: 0 12px 28px rgba(16, 185, 129, 0.15);
  border-color: #10b981;
}

.chart-container h3 {
  font-size: 1.125rem;
  font-weight: 700;
  color: #f3f4f6;
  margin: 0 0 1.5rem 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.chart-container h3::before {
  content: '';
  width: 4px;
  height: 24px;
  background: linear-gradient(180deg, #10b981 0%, #34d399 100%);
  border-radius: 2px;
}

canvas {
  max-height: 300px;
}
</style>
