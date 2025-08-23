
using MediFlowN.Models.DTOs;

namespace MediFlowN.Interfaces
{
    public interface ITokenService
    {
        public Task<string> GenerateToken(LoginUserDTO user);
    }
}