<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rescue-modal-title"
      @click.self="emitClose"
    >
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <span class="modal-badge">{{ t('modal.badge') }}</span>
            <h2 id="rescue-modal-title">{{ t('modal.title') }}</h2>
          </div>
          <button
            type="button"
            class="modal-close"
            :aria-label="t('modal.close')"
            @click="emitClose"
          >
            &times;
          </button>
        </div>

        <div class="modal-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'donation'"
            class="tab-btn"
            :class="{ active: activeTab === 'donation' }"
            @click="switchTab('donation')"
          >
            {{ t('modal.tabDonation') }}
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'community'"
            class="tab-btn"
            :class="{ active: activeTab === 'community' }"
            @click="switchTab('community')"
          >
            {{ t('modal.tabCommunity') }}
          </button>
        </div>

        <p v-if="errorMsg" class="form-error" role="alert">{{ errorMsg }}</p>
        <p v-if="successMsg" class="form-success" role="status">{{ successMsg }}</p>

        <!-- Donation Form -->
        <form v-if="activeTab === 'donation'" class="modal-form" @submit.prevent="onSubmitDonation">
          <label class="field">
            <span>{{ t('modal.regionLabel') }}</span>
            <select v-model.number="donationForm.regionId" required>
              <option v-for="r in store.regions" :key="r.id" :value="r.id">
                {{ r.name }}
              </option>
            </select>
          </label>

          <label class="field">
            <span>{{ t('modal.donorLabel') }}</span>
            <input
              v-model="donationForm.donorName"
              type="text"
              :placeholder="t('modal.donorPlaceholder')"
              required
              maxlength="80"
            />
          </label>

          <div class="field-row">
            <label class="field">
              <span>{{ t('modal.itemLabel') }}</span>
              <input
                v-model="donationForm.foodItem"
                type="text"
                :placeholder="t('modal.itemPlaceholder')"
                required
                maxlength="40"
              />
            </label>
            <label class="field">
              <span>{{ t('modal.weightLabel') }}</span>
              <input
                v-model.number="donationForm.weightKg"
                type="number"
                min="1"
                max="10000"
                step="1"
                required
              />
            </label>
          </div>

          <label class="field">
            <span>{{ t('modal.beneficiariesLabel') }}</span>
            <input
              v-model.number="donationForm.beneficiaries"
              type="number"
              min="1"
              max="5000"
              step="1"
              required
            />
          </label>

          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="emitClose">
              {{ t('modal.cancel') }}
            </button>
            <button type="submit" class="btn-submit">
              {{ t('modal.submitDonation') }}
            </button>
          </div>
        </form>

        <!-- Community Registration Form -->
        <form v-else class="modal-form" @submit.prevent="onSubmitCommunity">
          <label class="field">
            <span>{{ t('modal.communityNameLabel') }}</span>
            <input
              v-model="communityForm.name"
              type="text"
              :placeholder="t('modal.communityNamePlaceholder')"
              required
              maxlength="80"
            />
          </label>

          <label class="field">
            <span>{{ t('modal.coordinatorLabel') }}</span>
            <input
              v-model="communityForm.coordinator"
              type="text"
              :placeholder="t('modal.coordinatorPlaceholder')"
              required
              maxlength="60"
            />
          </label>

          <label class="field">
            <span>{{ t('modal.descriptionLabel') }}</span>
            <textarea
              v-model="communityForm.description"
              rows="2"
              :placeholder="t('modal.descriptionPlaceholder')"
              maxlength="200"
            ></textarea>
          </label>

          <label class="field">
            <span>{{ t('modal.itemsCsvLabel') }}</span>
            <input
              v-model="communityForm.initialItems"
              type="text"
              placeholder="sayur, beras, roti"
              maxlength="100"
            />
          </label>

          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="emitClose">
              {{ t('modal.cancel') }}
            </button>
            <button type="submit" class="btn-submit">
              {{ t('modal.submitCommunity') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { reactive, ref, watch, onMounted, onUnmounted } from 'vue'
import { useRescueStore } from '@/stores/rescueStore'
import { useLanguage } from '@/composables/useLanguage'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  initialTab: {
    type: String,
    default: 'donation',
  },
  defaultRegionId: {
    type: Number,
    default: null,
  },
})

const emit = defineEmits(['close', 'submitted'])

const store = useRescueStore()
const { t } = useLanguage()

const activeTab = ref(props.initialTab)
const errorMsg = ref('')
const successMsg = ref('')

const donationForm = reactive({
  regionId: props.defaultRegionId || store.regions[0]?.id || 1,
  donorName: '',
  foodItem: '',
  weightKg: 15,
  beneficiaries: 8,
})

const communityForm = reactive({
  name: '',
  coordinator: '',
  description: '',
  initialItems: 'sayur, beras',
})

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      activeTab.value = props.initialTab
      errorMsg.value = ''
      successMsg.value = ''
      if (props.defaultRegionId) {
        donationForm.regionId = props.defaultRegionId
      } else if (!store.regions.some((r) => r.id === donationForm.regionId)) {
        donationForm.regionId = store.regions[0]?.id || 1
      }
    }
  },
)

const switchTab = (tab) => {
  activeTab.value = tab
  errorMsg.value = ''
  successMsg.value = ''
}

const emitClose = () => {
  emit('close')
}

const onKeydown = (e) => {
  if (e.key === 'Escape' && props.open) {
    emitClose()
  }
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onUnmounted(() => document.removeEventListener('keydown', onKeydown))

const onSubmitDonation = () => {
  errorMsg.value = ''
  try {
    const entry = store.submitDonation(donationForm)
    successMsg.value = `${t('modal.donationSuccess')} (+${entry.weightKg} kg → ${entry.regionName})`
    donationForm.donorName = ''
    donationForm.foodItem = ''
    emit('submitted', { type: 'donation', entry })
  } catch (err) {
    errorMsg.value = err.message
  }
}

const onSubmitCommunity = () => {
  errorMsg.value = ''
  try {
    const created = store.registerCommunity(communityForm)
    successMsg.value = `${t('modal.communitySuccess')} (${created.name})`
    communityForm.name = ''
    communityForm.coordinator = ''
    communityForm.description = ''
    emit('submitted', { type: 'community', region: created })
  } catch (err) {
    errorMsg.value = err.message
  }
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgba(3, 7, 18, 0.78);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.modal-card {
  width: 100%;
  max-width: 520px;
  background: #111827;
  border: 1px solid rgba(16, 185, 129, 0.35);
  border-radius: 20px;
  padding: 1.75rem;
  color: #f3f4f6;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.modal-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background: rgba(16, 185, 129, 0.15);
  border: 1px solid rgba(16, 185, 129, 0.35);
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  color: #6ee7b7;
  text-transform: uppercase;
  margin-bottom: 0.5rem;
}

.modal-header h2 {
  font-size: 1.375rem;
  font-weight: 700;
  margin: 0;
  color: #ffffff;
}

.modal-close {
  background: rgba(55, 65, 81, 0.5);
  border: 1px solid rgba(156, 163, 175, 0.25);
  color: #e5e7eb;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  font-size: 1.5rem;
  line-height: 1;
  cursor: pointer;
}

.modal-close:hover {
  background: rgba(239, 68, 68, 0.2);
  border-color: #ef4444;
  color: #fca5a5;
}

.modal-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  padding: 0.25rem;
  background: rgba(31, 41, 55, 0.9);
  border-radius: 12px;
  margin-bottom: 1.25rem;
}

.tab-btn {
  padding: 0.65rem 1rem;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #9ca3af;
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-btn.active {
  background: #10b981;
  color: #ffffff;
}

.form-error {
  padding: 0.75rem 1rem;
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.4);
  border-radius: 10px;
  color: #fca5a5;
  font-size: 0.875rem;
  margin-bottom: 1rem;
}

.form-success {
  padding: 0.75rem 1rem;
  background: rgba(16, 185, 129, 0.15);
  border: 1px solid rgba(16, 185, 129, 0.4);
  border-radius: 10px;
  color: #6ee7b7;
  font-size: 0.875rem;
  margin-bottom: 1rem;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.field-row {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 0.75rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.field span {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #d1fae5;
}

.field input,
.field select,
.field textarea {
  width: 100%;
  padding: 0.65rem 0.85rem;
  background: #1f2937;
  border: 1px solid rgba(16, 185, 129, 0.3);
  border-radius: 10px;
  color: #f9fafb;
  font-size: 0.9rem;
  font-family: inherit;
}

.field input:focus,
.field select:focus,
.field textarea:focus {
  border-color: #34d399;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.btn-secondary {
  padding: 0.7rem 1.25rem;
  background: rgba(55, 65, 81, 0.6);
  border: 1px solid rgba(156, 163, 175, 0.3);
  border-radius: 10px;
  color: #e5e7eb;
  font-weight: 600;
  cursor: pointer;
}

.btn-submit {
  padding: 0.7rem 1.5rem;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: none;
  border-radius: 10px;
  color: #ffffff;
  font-weight: 700;
  cursor: pointer;
}

.btn-submit:hover {
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
}
</style>
