import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'
import type { DraftPatient, Patient } from '../types'

type PacientesState = {
    pacientes: Patient[];
    pacienteActivo: Patient | null;
    agregarPaciente: (data: DraftPatient) => void;
    eliminarPaciente: (id: Patient['id']) => void;
    establecerPacienteActivo: (paciente: Patient) => void;
    actualizarPaciente: (data: DraftPatient) => void;
    limpiarPacienteActivo: () => void;
}

const crearPaciente = (data: DraftPatient): Patient => {
    return {
        id: uuidv4(),
        ...data
    }
}

const SEED_DEMO_PATIENTS = true

const DEMO_PACIENTES: DraftPatient[] = [
    {
        name: 'Maximiliano',
        caretaker: 'Carla Gómez',
        email: 'carla.gomez@example.com',
        date: '2026-04-02',
        symptoms: 'Apatía y falta de apetito desde hace 2 días.',
    },
    {
        name: 'Luna Mia',
        caretaker: 'Roberto Díaz',
        email: 'roberto.diaz@example.com',
        date: '2026-03-28',
        symptoms: 'Tos intermitente y estornudos frecuentes.',
    },
    {
        name: 'Pelusita',
        caretaker: 'Mariana Ruiz',
        email: 'mariana.ruiz@example.com',
        date: '2026-04-10',
        symptoms: 'Picazón intensa y enrojecimiento en la piel.',
    },
    {
        name: 'RockyBoy',
        caretaker: 'Sergio Lara',
        email: 'sergio.lara@example.com',
        date: '2026-04-12',
        symptoms: 'Cojea de la pata trasera derecha al caminar.',
    },
    {
        name: 'Nube Azul',
        caretaker: 'Valeria Soto',
        email: 'valeria.soto@example.com',
        date: '2026-04-14',
        symptoms: 'Vómitos ocasionales tras comer y decaimiento.',
    },
]

export const usePacienteStore = create<PacientesState>()(
    persist(
        (set) => ({
            pacientes: [],
            pacienteActivo: null,
            agregarPaciente: (data) =>
                set((state) => ({
                    pacientes: [...state.pacientes, crearPaciente(data)],
                })),

            eliminarPaciente: (id) => {
                set((state) => ({
                    pacientes: state.pacientes.filter((paciente) => paciente.id !== id),
                }))
            },

            establecerPacienteActivo: (paciente) => {
                set(() => ({
                    pacienteActivo: paciente,
                }))
            },

            actualizarPaciente: (data) => {
                set((state) => ({
                    pacientes: state.pacientes.map((paciente) =>
                        paciente.id === state.pacienteActivo?.id
                            ? { id: paciente.id, ...data }
                            : paciente
                    ),
                    pacienteActivo: null,
                }))
            },

            limpiarPacienteActivo: () => {
                set(() => ({
                    pacienteActivo: null,
                }))
            },
        }),
        {
            name: 'pacientes-storage-v1',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({ pacientes: state.pacientes }),
            onRehydrateStorage: () => (state, error) => {
                if (error || !state || !SEED_DEMO_PATIENTS) return
                if (state.pacientes.length > 0) return
                if (typeof state.agregarPaciente !== 'function') return

                DEMO_PACIENTES.forEach((paciente) => state.agregarPaciente(paciente))
            },
        }
    )
)
