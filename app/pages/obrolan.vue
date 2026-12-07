<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  AlertTriangle,
  MessageCircle,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-vue-next'

definePageMeta({
  middleware: 'auth',
})

const {
  chats,
  activeChatRoomId,
  sendChatMessage,
} = useKerjaInState()

const draftMessage = ref('')

const activeRoom = computed(
  () => chats.value.find(r => r.id === activeChatRoomId.value) || chats.value[0],
)

function selectRoom(roomId: string) {
  activeChatRoomId.value = roomId
  const room = chats.value.find(r => r.id === roomId)
  if (room) {
    room.unreadCount = 0
  }
}

function handleSend() {
  if (!activeRoom.value || !draftMessage.value.trim()) return
  sendChatMessage(activeRoom.value.id, draftMessage.value)
  draftMessage.value = ''
}
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
    <div>
      <h1 class="text-lg sm:text-xl font-semibold text-[#111827]">
        Obrolan Internal
      </h1>
      <p class="text-xs sm:text-sm font-normal text-[#6B7280] mt-0.5">
        Komunikasi aman tanpa perlu membagikan nomor WhatsApp sebelum kesepakatan terkunci.
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
      <!-- Daftar Ruang Percakapan -->
      <section aria-label="Daftar Percakapan" class="md:col-span-4 space-y-2.5">
        <button
          v-for="room in chats"
          :key="room.id"
          type="button"
          class="w-full min-h-[56px] rounded-xl border p-3.5 text-left flex items-center justify-between gap-3 transition-all duration-200 hover:border-[#18181B]/35 hover:shadow-[0_2px_12px_rgba(15,92,84,0.06)]"
          :class="
            activeRoom?.id === room.id
              ? 'bg-[#F0F7F6] border-[#18181B]'
              : room.isOfficialAdmin
                ? 'bg-white border-[#18181B] hover:bg-[#F5F4F0]'
                : 'bg-white border-[#E4E4E7] hover:bg-[#F5F4F0]'
          "
          @click="selectRoom(room.id)"
        >
          <div class="flex items-center gap-3 min-w-0">
            <div
              class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 font-semibold text-sm bg-[#18181B] text-white"
            >
              <ShieldAlert v-if="room.isOfficialAdmin" class="w-5 h-5" />
              <span v-else>{{ room.counterpartName.charAt(0) }}</span>
            </div>

            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-sm font-semibold text-[#111827] truncate">
                  {{ room.counterpartName }}
                </span>
                <span
                  v-if="room.isOfficialAdmin"
                  class="px-2 py-0.5 rounded-md bg-[#F5F4F0] border border-[#E4E4E7] text-[#18181B] text-[10px] font-medium shrink-0"
                >
                  Resmi
                </span>
                <ShieldCheck
                  v-else-if="room.counterpartKtpVerified"
                  class="w-3.5 h-3.5 text-[#18181B] shrink-0"
                />
              </div>
              <p class="text-xs font-normal text-[#6B7280] truncate mt-0.5">
                {{ room.jobTitle }}
              </p>
            </div>
          </div>

          <span
            v-if="room.unreadCount > 0"
            class="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#18181B] text-white text-[11px] font-medium flex items-center justify-center shrink-0"
          >
            {{ room.unreadCount }}
          </span>
        </button>
      </section>

      <!-- Jendela Percakapan Aktif -->
      <section
        v-if="activeRoom"
        class="md:col-span-8 rounded-xl bg-white border border-[#E4E4E7] overflow-hidden flex flex-col"
      >
        <div class="px-4 py-3 border-b border-[#E4E4E7] bg-white flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="text-sm font-semibold text-[#111827] truncate">
              {{ activeRoom.counterpartName }}
            </div>
            <div class="text-[11px] font-normal text-[#6B7280] truncate">
              {{ activeRoom.jobTitle }}
            </div>
          </div>
          <MessageCircle class="w-4 h-4 text-[#18181B] shrink-0" />
        </div>

        <!-- Daftar Pesan -->
        <div class="p-4 space-y-3 min-h-[320px] max-h-[440px] overflow-y-auto bg-[#F5F4F0]">
          <div
            v-for="msg in activeRoom.messages"
            :key="msg.id"
            class="flex flex-col"
            :class="msg.isMe ? 'items-end' : 'items-start'"
          >
            <!-- Pesan Teguran Resmi Admin -->
            <div
              v-if="msg.isAdminWarning"
              class="w-full rounded-xl bg-red-50 border border-red-200 p-3.5 space-y-1.5"
            >
              <div class="flex items-center gap-1.5 text-[11px] font-semibold text-red-700">
                <AlertTriangle class="w-4 h-4 shrink-0" />
                <span>PERINGATAN / TEGURAN RESMI ADMIN KERJAIN</span>
              </div>
              <p class="text-xs font-normal text-[#111827] leading-relaxed">
                {{ msg.text }}
              </p>
              <div class="text-[10px] font-normal text-[#6B7280]">
                {{ msg.timestamp }}
              </div>
            </div>

            <!-- Pesan Biasa -->
            <div
              v-else
              class="max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
              :class="
                msg.isMe
                  ? 'bg-[#18181B] text-white'
                  : 'bg-white border border-[#E4E4E7] text-[#111827]'
              "
            >
              <p class="font-normal">{{ msg.text }}</p>
              <div
                class="text-[10px] mt-1"
                :class="msg.isMe ? 'text-white/75' : 'text-[#6B7280]'"
              >
                {{ msg.timestamp }}
              </div>
            </div>
          </div>
        </div>

        <!-- Input Kirim Pesan -->
        <form
          class="px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:pb-3 border-t border-[#E4E4E7] bg-white flex items-center gap-2.5"
          @submit.prevent="handleSend"
        >
          <input
            v-model="draftMessage"
            type="text"
            aria-label="Tulis pesan singkat"
            placeholder="Tulis pesan singkat..."
            class="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
          >
          <button
            type="submit"
            class="min-w-[44px] min-h-[44px] px-4 rounded-lg bg-[#18181B] hover:bg-[#0B4741] text-white flex items-center justify-center shrink-0 transition-colors"
            aria-label="Kirim pesan"
          >
            <Send class="w-4 h-4" />
          </button>
        </form>
      </section>
    </div>
  </div>
</template>
