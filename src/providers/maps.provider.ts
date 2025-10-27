import axios from 'axios';
import { ENVIRONMENT } from 'src/config/env.config';
import { ResponseProvider } from './response.provider';

export class MapsProvider {
  static async getPlaces(queryText = '') {
    if (!queryText.trim()) return [];

    try {
      const response = await axios.post(
        'https://places.googleapis.com/v1/places:searchText',
        {
          textQuery: queryText,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': ENVIRONMENT.OAUTH.GOOGLE_MAPS_API_KEY,
            'X-Goog-FieldMask':
              'places.displayName,places.formattedAddress,places.priceLevel,places.location,places.id,places.types',
          },
        },
      );

      const places = response.data?.places || [];
      return ResponseProvider.getSuccessResponse({
        message: 'Places retrieved successfully',
        data: {
          places,
        },
      });
    } catch (error) {
      console.log(error);
      console.error(
        'Error fetching places:',
        error.response?.data || error.message,
      );
      return ResponseProvider.getSuccessResponse({
        message: 'Places retrieved successfully',
        data: {
          places: [],
        },
      });
    }
  }
}
