<!--
 * SensorTag Component
 * 
 * This component displays detailed information about a selected sensor on a map.
 * It is designed to be positioned dynamically based on the sensor's location on the screen.
 * The component shows various sensor readings such as temperature, humidity, air quality,
 * and battery level, and provides navigation controls to switch between sensors.
 * 
 * @displayName SensorTag
 * @usage
 * <SensorTag
 *   :markerPosition="{ x: 100, y: 200 }"
 * />
 -->
<template>
  <!-- Compact tag for the mobile layout (Figma: Mobile / 01-sensor-overview) -->
  <div
    v-if="compact"
    class="w-[225px] rounded-[10px] bg-[#FAFAFA] p-3 text-[13px] leading-[1.15] text-black shadow-[0_0_5px_rgba(0,0,0,0.15)] pointer-events-auto dark:bg-gray-900 dark:text-white"
    data-testid="sensor-tag-compact"
  >
    <div
      class="flex items-center gap-1 border-b border-black/15 pb-1 dark:border-white/15"
    >
      <button
        class="-m-1 p-2"
        :aria-label="t('Previous sensor')"
        @click="sensorDetailStore.selectPreviousSensor"
      >
        <UIcon name="i-heroicons-arrow-left" class="block" />
      </button>
      <button
        class="p-2"
        :aria-label="t('Next sensor')"
        @click="sensorDetailStore.selectNextSensor"
      >
        <UIcon name="i-heroicons-arrow-right" class="block" />
      </button>
      <button
        class="-m-1 ml-auto p-2"
        :aria-label="t('Open sensor details')"
        @click="openSensorDetail"
      >
        <UIcon name="i-heroicons-arrow-up-right" class="block" />
      </button>
    </div>
    <p class="mt-2">
      {{ selectedSensor.location }}
      <span class="text-black/30 dark:text-white/40">{{
        selectedSensor.updatedAgo
      }}</span>
    </p>
    <p class="mt-1">
      {{ selectedSensor.temperature.toFixed(1) }}°C ·
      {{ selectedSensor.humidity.toFixed(0) }}% {{ t('humidity')
      }}<template v-if="aqi && aqi.aqi !== null">
        · {{ t('AQI') }} {{ aqi.aqi }} ({{ t(aqi.category) }})</template
      >
    </p>
  </div>
  <UCard
    v-else
    class="w-[280px] z-[1000] pointer-events-auto absolute"
    :ui="cardStyle"
    :style="positionStyle"
  >
    <template #header>
      <div class="flex justify-between items-center">
        <div class="flex gap-2">
          <UButton
            data-testid="previous-sensor"
            color="gray"
            variant="ghost"
            icon="i-heroicons-arrow-left"
            @click="sensorDetailStore.selectPreviousSensor"
          />
          <UButton
            data-testid="next-sensor"
            color="gray"
            variant="ghost"
            icon="i-heroicons-arrow-right"
            @click="sensorDetailStore.selectNextSensor"
          />
        </div>
        <div class="flex gap-2">
          <UButton
            data-testid="open-detail"
            color="primary"
            variant="ghost"
            icon="i-heroicons-arrow-top-right-on-square"
            @click="openSensorDetail"
          />
          <UButton
            data-testid="close-info"
            color="gray"
            variant="ghost"
            icon="i-heroicons-x-mark"
            @click="sensorDetailStore.closeSensorInfo"
          />
        </div>
      </div>
    </template>
    <div class="p-4">
      <h3 class="text-lg font-semibold mb-1">{{ selectedSensor.location }}</h3>
      <span class="text-sm text-gray-500 block mb-4">
        {{ t('Last updated:') }} {{ selectedSensor.timestamp }}
      </span>
      <div class="grid grid-cols-2 gap-4">
        <div class="flex items-center">
          <UIcon name="i-heroicons-beaker" class="mr-2 text-gray-600" />
          <span>{{ selectedSensor.temperature.toFixed(1) }}°C</span>
        </div>
        <div class="flex items-center">
          <UIcon name="i-heroicons-cloud" class="mr-2 text-gray-600" />
          <span>{{ selectedSensor.humidity.toFixed(1) }}%</span>
        </div>
        <div class="flex items-center">
          <UIcon name="i-heroicons-sparkles" class="mr-2 text-gray-600" />
          <span v-if="aqiStore.loading">{{ t('Loading…') }}</span>
          <span
            v-else-if="aqi && aqi.aqi !== null"
            :style="{ color: aqi.color ?? undefined }"
          >
            {{ aqi.aqi }}
            <span class="text-xs">({{ t(aqi.category) }})</span>
          </span>
          <span v-else>—</span>
        </div>
        <div class="flex items-center">
          <UIcon name="i-heroicons-battery-50" class="mr-2 text-gray-600" />
          <span>{{ selectedSensor.batteryLevel }}%</span>
        </div>
      </div>
    </div>
  </UCard>
</template>

<script setup lang="ts">
import { computed, PropType, watch } from 'vue'
import { formatDistanceToNowStrict, isValid } from 'date-fns'
import { useSensorDetailStore } from '../../stores/sensorDetail'
import type { Sensor } from '../../stores/sensorDetail'
import { useAqiStore } from '../../stores/useAqi'
import { t, lang, dateLocale } from '../../utils/i18n'

interface MarkerPosition {
  x: number
  y: number
}

interface FormattedSensor {
  id: string
  moduleid: string
  location: string
  temperature: number
  humidity: number
  airQuality: string
  batteryLevel: number
  timestamp: string
}

const props = defineProps({
  markerPosition: {
    type: Object as PropType<MarkerPosition>,
    required: true,
  },
  compact: {
    type: Boolean,
    default: false,
  },
})

const sensorDetailStore = useSensorDetailStore()
const aqiStore = useAqiStore()

const selectedSensor = computed(() => {
  const sensor = sensorDetailStore.selectedSensor
  if (!sensor) return null

  const ts = new Date(sensor.timestamp)

  return {
    id: sensor.moduleid,
    moduleid: sensor.moduleid,
    location: sensor.ecohub_location,
    temperature: sensor.temperature,
    humidity: sensor.relative_humidity,
    batteryLevel: 100,
    updatedAgo: isValid(ts)
      ? formatDistanceToNowStrict(ts, { locale: dateLocale() })
      : '',
    timestamp: ts.toLocaleString(lang(), {
      timeZone: 'America/New_York',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }),
  }
})

const aqi = computed(() => {
  const m = selectedSensor.value?.moduleid
  return m ? aqiStore.getAQI(m) : undefined
})

watch(
  () => selectedSensor.value?.moduleid,
  (moduleId) => {
    if (moduleId) aqiStore.fetchAQI(moduleId)
  },
  { immediate: true }
)

const {
  toggleSensorDetail,
  closeSensorInfo,
  selectNextSensor,
  selectPreviousSensor,
} = sensorDetailStore

const positionStyle = computed(() => {
  const { x, y } = props.markerPosition
  const offset = 10
  const infoWidth = 280
  const infoHeight = 250

  let left = x + offset
  let top = y + offset

  if (typeof window !== 'undefined') {
    const { innerWidth, innerHeight } = window
    if (left + infoWidth > innerWidth) {
      left = x - infoWidth - offset
    }
    if (top + infoHeight > innerHeight) {
      top = y - infoHeight - offset
    }
  }

  return {
    left: `${left}px`,
    top: `${top}px`,
  }
})

const cardStyle = {
  base: 'bg-white dark:bg-gray-800 shadow-lg',
  body: 'p-0',
  header: 'p-3 border-b border-gray-200 dark:border-gray-700',
}

const openSensorDetail = () => {
  sensorDetailStore.toggleSensorDetail()
}
</script>
