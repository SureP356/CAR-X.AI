interface CarQueryMake {
  make_id: string
  make_display: string
  make_is_common: string
  make_country: string
}

interface CarQueryModel {
  model_make_id: string
  model_name: string
  model_trim: string
  model_year: string
  model_body: string
  model_engine_position: string
  model_engine_cc: string
  model_engine_cyl: string
  model_engine_type: string
  model_engine_valves_per_cyl: string
  model_engine_power_ps: string
  model_engine_power_rpm: string
  model_engine_torque_nm: string
  model_engine_torque_rpm: string
  model_engine_bore_mm: string
  model_engine_stroke_mm: string
  model_engine_compression: string
  model_engine_fuel: string
  model_top_speed_kph: string
  model_0_to_100_kph: string
  model_drive: string
  model_transmission_type: string
  model_seats: string
  model_doors: string
  model_weight_kg: string
  model_length_mm: string
  model_width_mm: string
  model_height_mm: string
  model_wheelbase_mm: string
  model_lkm_hwy: string
  model_lkm_mixed: string
  model_lkm_city: string
  model_fuel_cap_l: string
  model_sold_in_us: string
  model_co2: string
  model_make_display: string
}

const CAR_QUERY_BASE_URL = 'https://www.carqueryapi.com/api/0.3'

export class CarQueryAPI {
  async getMakes(): Promise<CarQueryMake[]> {
    try {
      const response = await fetch(`${CAR_QUERY_BASE_URL}/?cmd=getMakes&format=json`)
      const data = await response.json()
      return data.Makes || []
    } catch (error) {
      console.error('Error fetching makes:', error)
      return []
    }
  }

  async getModels(makeId: string, year?: string): Promise<CarQueryModel[]> {
    try {
      const yearParam = year ? `&year=${year}` : ''
      const response = await fetch(
        `${CAR_QUERY_BASE_URL}/?cmd=getModels&make=${makeId}${yearParam}&format=json`
      )
      const data = await response.json()
      return data.Models || []
    } catch (error) {
      console.error('Error fetching models:', error)
      return []
    }
  }

  async getYears(makeId: string, model?: string): Promise<string[]> {
    try {
      const modelParam = model ? `&model=${model}` : ''
      const response = await fetch(
        `${CAR_QUERY_BASE_URL}/?cmd=getYears&make=${makeId}${modelParam}&format=json`
      )
      const data = await response.json()
      return data.Years?.map((y: any) => y.year) || []
    } catch (error) {
      console.error('Error fetching years:', error)
      return []
    }
  }

  async getTrims(makeId: string, model: string, year: string): Promise<CarQueryModel[]> {
    try {
      const response = await fetch(
        `${CAR_QUERY_BASE_URL}/?cmd=getTrims&make=${makeId}&model=${model}&year=${year}&format=json`
      )
      const data = await response.json()
      return data.Trims || []
    } catch (error) {
      console.error('Error fetching trims:', error)
      return []
    }
  }
}

export const carQueryAPI = new CarQueryAPI()