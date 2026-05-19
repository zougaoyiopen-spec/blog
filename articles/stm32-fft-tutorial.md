## 前言

学习单片机，就避不开 stm32，学习 stm32，就避不开 ADC 采样，学习 ADC 采样，就避不开 FFT——快速傅里叶变换。本文将给大家分享 FFT 的使用，本教程使用 **stm32f407VET6**，基于 CubeMX 与 Keil5 软件开发，将逐步带领大家实现 FFT 测量采样信号的**频率和幅度**。（由于 FFT 测量相位差需要用到 ADC 同步采样，所以将在下篇博客与大家分享哈）

## FFT 介绍

stm32 的 FFT 究其根本其实就是三个函数的使用，下面也就是教大家如何去用。

```c
arm_cfft_radix2_instance_f32 scfft;
arm_cfft_f32(&arm_cfft_sR_f32_len1024, fft_inputbuf, 0, 1);
arm_cmplx_mag_f32(fft_inputbuf, fft_outputbuf, FFT_LENGTH);
```

快速傅里叶变换（FFT）是一种有效计算离散傅里叶变换（DFT）的算法，它将信号从**时域转换到频域**。通过频域分析，可以更容易地理解和处理信号的频率成分。在嵌入式系统中，特别是在像 STM32F407 这样的微控制器上，FFT 常用于音频处理、振动分析和通信等领域。

![](https://i-blog.csdnimg.cn/direct/2cbee701864f455d9a0c8130442fe7f7.png)

STM32F407 是一款基于 ARM Cortex-M4 内核的微控制器，具有 **DSP（数字信号处理）指令集**，非常适合进行快速傅里叶变换等复杂的信号处理操作。使用 CubeMX 配置 STM32 硬件外设，通过 Keil5 搭配 HAL 库开发，使得我们可以在嵌入式系统中轻松实现 FFT 功能。

## 基础知识

本文将直接进入 FFT 的使用，关于 ADC 的配置与介绍，大家可以看看这两篇博客。

- [stm32-HAL 电赛信号教程](https://blog.csdn.net/2301_79131841/article/details/140951288)
- [STM32——三重ADC交替采样—极限采样率7.2M](https://blog.csdn.net/2301_79131841/article/details/141086606)

## DSP 库调用

**（1）先添加 DSP 库**

![](https://i-blog.csdnimg.cn/direct/b082d96e4e9a431e9695182e4878d649.png)

**（2）添加下面三个宏**

```c
ARM_MATH_CM4, __CC_ARM, ARM_MATH_M
```

![](https://i-blog.csdnimg.cn/direct/eabf4429a25341bba4aa87dc96cca93d.png)

**（3）最后添加上这些头文件，OK，调用步骤完成。**

```c
#include "arm_math.h"
#include "arm_const_structs.h"
```

## 代码示例

**（1）先进行采样数据个数、采样率、FFT 数据处理个数的定义。**

> 注意：`FFT_LENGTH` 需要与 `ADC1_DMA_Size` 大小一致，采样率定义需要与 CubeMX 中配置相同。

```c
/* Private define ------------------------------------------------------------*/
/* USER CODE BEGIN PD */
#define FFT_LENGTH 1024
#define ADC1_DMA_Size 1024
int SAM_FRE = 2000000; //采样率
```

**（2）再定义数组。**

- `fft_inputbuf[FFT_LENGTH*2]` 是 FFT 输入数组
- `fft_outputbuf[FFT_LENGTH]` 是 FFT 输出数组
- `ADC1_ConvertedValue[ADC1_DMA_Size]` 是 ADC 采集到的数据

这里先以 1024 个点为例。

```c
/* USER CODE BEGIN PV */
float fft_inputbuf[FFT_LENGTH * 2];
float fft_outputbuf[FFT_LENGTH];
uint32_t ADC1_ConvertedValue[ADC1_DMA_Size];
```

**（3）调用 FFT 函数进行计算。**

调用 `arm_cfft_radix2_instance_f32 scfft` 定义结构体 scfft。调用 `arm_cfft_f32()` 和 `arm_cmplx_mag_f32()` 进行计算。

这里直接生成一个频率 **200kHz 与 400kHz**，电压为 **0.825V** 的混合信号进行处理，添加了 1.65V 的抬升信号。

```c
arm_cfft_radix2_instance_f32 scfft;
/* USER CODE END 2 */

/* Infinite loop */
/* USER CODE BEGIN WHILE */
while (1)
{
    while (flag == 1)
    {
        HAL_ADC_Start_DMA(&hadc1, (uint32_t*)ADC1_ConvertedValue, ADC1_DMA_Size);
        HAL_Delay(1000);

        for (i = 0; i < FFT_LENGTH; i++)
        {
            // 数组实部放采集到的数据
            fft_inputbuf[2 * i] = ((sin(2 * PI * 200000 * i / SAM_FRE) + 1) * 1024
                                 + (sin(2 * PI * 400000 * i / SAM_FRE) + 1) * 1024)
                                 * 3.3f / 4095.0f;
            fft_inputbuf[2 * i + 1] = 0; // 虚部都放 0
        }

        arm_cfft_f32(&arm_cfft_sR_f32_len1024, fft_inputbuf, 0, 1);
        arm_cmplx_mag_f32(fft_inputbuf, fft_outputbuf, FFT_LENGTH);

        for (i = 0; i < FFT_LENGTH; i++)
        {
            printf("%d,%f\r\n", i, fft_outputbuf[i]); // 未加窗
        }
    }
}
```

![](https://i-blog.csdnimg.cn/direct/d7f294a41802428b8f3879c8725dde8a.png)

## FFT 结果分析

FFT 结果如下图：

![](https://i-blog.csdnimg.cn/direct/eb252cd994d048518dc19432a5d6e23c.png)

![](https://i-blog.csdnimg.cn/direct/d8a09f473ba4449e9a0275cb90f986ac.png)

如果大家有了解 FFT 的原理，会知道 `fft_outputbuf` 中的值并不是我们最终结果。这 1024 个点中，索引为 0 的点代表**直流偏置信号**，剩下的会关于第 512 个点对称。由于对称，我们只需要去分析前面 512 个点。

那么**我们怎么去计算信号的频率和幅度呢？**

### （1）直流偏置信号幅度

![](https://latex.csdn.net/eq?U_d%3D%5Cfrac%7BU%7D%7BFFT-length%7D)

由于单片机不能采集负电压，所以我们往往会先加上一个直流偏置。U 表示索引为 0 的点的值，FFT_length 表示 FFT 数据处理的个数。

> Ud = 1692 / 1024 = 1.6523 V

### （2）频率

![](https://latex.csdn.net/eq?F%3D%5Cfrac%7BN*FS%7D%7BFFT-length%7D)

N 表示数据索引即 1~512，FS 表示采样率，FFT_length 表示 FFT 数据处理的个数。（大家可以看到，我们计算出的频率是一个离散的范围）

> F1 = 102 × 2000000 / 1024 = 199218 Hz  
> F2 = 205 × 2000000 / 1024 = 400390 Hz

### （3）幅度

![](https://latex.csdn.net/eq?U_a%3D%5Cfrac%7BU_n*2%7D%7BFFT-length%7D)

Un 表示索引为 n 的点的值，FFT_length 表示 FFT 数据处理的个数。

## 结语

FFT 处理往往会有**频谱泄露**，大家可以进行加窗处理（如下）。对了，提一嘴，反快速傅里叶变换——**IFFT** 和这差不多，只不过改了个参数，也放在下面。好啦，希望这篇博客对大家有所帮助，有疑问或建议欢迎留言！如果需要完整代码，可以私我或留言。

### 加窗处理

```c
for (i = 0; i < FFT_LENGTH; i++)
{
    fft_inputbuf_win[i * 2] *= (0.5 - 0.5 * cos((2 * PI * i) / FFT_LENGTH - 1));
}
```

### IFFT（反快速傅里叶变换）

```c
arm_cfft_radix4_init_f32(&scfft, FFT_LENGTH, 1, 1);  // 反 FFT --- IFFT
arm_cfft_f32(&arm_cfft_sR_f32_len1024, fft_inputbuf, 1, 1);

for (i = 0; i < FFT_LENGTH; i++)
{
    printf("%f\r\n", fft_inputbuf[2 * i]);
}
```
