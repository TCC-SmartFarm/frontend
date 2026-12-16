import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useUserId } from "@/services/auth";
import { sensorKeys } from "@/services/sensors/query-keys";
import { registerSensor, type SensorRegistration } from "@/services/sensors/register-sensor";

export const useRegisterSensor = () => {
  const { userId } = useUserId();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (registration: SensorRegistration) => {
      // Sem esta guarda, um clique antes de o useUserId responder gravaria uma
      // linha com userId vazio na tabela users.
      if (!userId) throw new Error("Identidade do usuário ainda não carregou");
      return registerSensor(userId, registration);
    },
    onSuccess: () => {
      // Invalida a lista inteira, e não só uma entrada: o sensor recém-cadastrado
      // só aparece depois que a ingestão associar o devEUI ao usuário, então não
      // há o que inserir no cache local — o que existe é uma lista desatualizada.
      queryClient.invalidateQueries({ queryKey: sensorKeys.list() });
    },
  });
};
